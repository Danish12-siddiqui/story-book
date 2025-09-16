import express from 'express';
import cors from 'cors';
import { writeFile, mkdir, unlink, access } from 'fs/promises';
import { join } from 'path';
import { randomUUID } from 'crypto';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { PrismaClient } from '@prisma/client';
import { enhance } from '@zenstackhq/runtime';
import { PaymentService } from './paymentService.js';
import { Webhook } from 'standardwebhooks';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = 3001;

// Initialize Prisma
const prisma = new PrismaClient();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use('/story-images', express.static(join(__dirname, 'public/story-images')));

class ImageStorageService {
  constructor(baseDir = 'public/story-images') {
    this.storageDir = join(__dirname, baseDir);
  }

  async initialize() {
    try {
      await access(this.storageDir);
    } catch {
      await mkdir(this.storageDir, { recursive: true });
    }
  }

  async saveImageFromDataUrl(dataUrl, storyId, pageNumber) {
    await this.initialize();

    const matches = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
    if (!matches) {
      throw new Error('Invalid data URL format');
    }

    const mimeType = matches[1];
    const base64Data = matches[2];
    const extension = this.getFileExtension(mimeType);
    
    const filename = `${storyId}_page${pageNumber}_${randomUUID()}${extension}`;
    const filePath = join(this.storageDir, filename);
    
    const imageBuffer = Buffer.from(base64Data, 'base64');
    await writeFile(filePath, imageBuffer);
    
    return `/story-images/${filename}`;
  }

  async deleteImage(filePath) {
    try {
      const filename = filePath.replace('/story-images/', '');
      const fullPath = join(this.storageDir, filename);
      await unlink(fullPath);
    } catch (error) {
      console.warn('Failed to delete image file:', filePath, error);
    }
  }

  getFileExtension(mimeType) {
    const extensions = {
      'image/jpeg': '.jpg',
      'image/jpg': '.jpg', 
      'image/png': '.png',
      'image/gif': '.gif',
      'image/webp': '.webp'
    };
    
    return extensions[mimeType] || '.jpg';
  }
}

const imageStorage = new ImageStorageService();

// Story Service class (server-side)
class StoryService {
  constructor(userId) {
    // Use raw Prisma for now to avoid ZenStack auth issues
    this.db = prisma;
    this.userId = userId;
  }

  async saveStory(clerkUserId, storyData) {
    try {
      console.log('Saving story for Clerk user:', clerkUserId);
      
      // First, find or create the user by Clerk ID
      const user = await this.db.user.upsert({
        where: { clerkId: clerkUserId },
        update: {},
        create: {
          clerkId: clerkUserId,
          email: `${clerkUserId}@temp.com`,
          firstName: 'User',
          lastName: 'Name'
        }
      });
      
      console.log('User found/created:', user.id);
      
      const savedStory = await this.db.story.create({
        data: {
          title: storyData.title,
          originalText: storyData.originalText,
          status: 'completed',
          userId: user.id, // Use internal user ID
        }
      });

      const pagesWithStoredImages = await Promise.all(
        storyData.pages.map(async (page) => {
          let imageUrl = page.imageUrl;
          
          if (imageUrl && imageUrl.startsWith('data:')) {
            try {
              imageUrl = await imageStorage.saveImageFromDataUrl(
                imageUrl, 
                savedStory.id, 
                page.pageNumber
              );
            } catch (error) {
              console.warn('Failed to save image to disk:', error);
            }
          }

          return {
            pageNumber: page.pageNumber,
            text: page.text,
            imagePrompt: page.imagePrompt,
            imageUrl: imageUrl || null
          };
        })
      );

      const updatedStory = await this.db.story.update({
        where: { id: savedStory.id },
        data: {
          pages: {
            create: pagesWithStoredImages
          },
          characters: {
            create: storyData.characters.map(character => ({
              name: character.name,
              description: character.description,
              imagePrompt: character.imagePrompt || null,
              photos: {
                create: character.photos.map(photo => ({
                  filename: photo.filename,
                  description: photo.description || null
                }))
              }
            }))
          }
        },
        include: {
          pages: true,
          characters: {
            include: {
              photos: true
            }
          }
        }
      });

      return updatedStory.id;
    } catch (error) {
      console.error('Error saving story:', error.message);
      console.error('Full error:', error);
      throw new Error(`Failed to save story: ${error.message}`);
    }
  }

  async getUserStories(clerkUserId) {
    try {
      // Find user by Clerk ID first
      const user = await this.db.user.findUnique({
        where: { clerkId: clerkUserId }
      });
      
      if (!user) {
        return []; // No user means no stories
      }
      
      const stories = await this.db.story.findMany({
        where: { userId: user.id },
        include: {
          pages: {
            orderBy: { pageNumber: 'asc' }
          },
          characters: {
            include: { photos: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      });
      return stories;
    } catch (error) {
      console.error('Error fetching user stories:', error);
      throw new Error('Failed to fetch stories');
    }
  }

  async getStoryById(storyId) {
    try {
      const story = await this.db.story.findUnique({
        where: { id: storyId },
        include: {
          pages: {
            orderBy: { pageNumber: 'asc' }
          },
          characters: {
            include: { photos: true }
          }
        }
      });
      return story;
    } catch (error) {
      console.error('Error fetching story:', error);
      throw new Error('Failed to fetch story');
    }
  }

  async deleteStory(storyId) {
    try {
      const story = await this.db.story.findUnique({
        where: { id: storyId },
        include: { pages: true }
      });

      if (story) {
        const deleteImagePromises = story.pages
          .filter(page => page.imageUrl && !page.imageUrl.startsWith('data:'))
          .map(page => imageStorage.deleteImage(page.imageUrl));
        
        await Promise.allSettled(deleteImagePromises);
      }

      await this.db.story.delete({
        where: { id: storyId }
      });
      
      return { success: true };
    } catch (error) {
      console.error('Error deleting story:', error);
      throw new Error('Failed to delete story');
    }
  }
}

// API Routes
app.post('/api/images/save', async (req, res) => {
  try {
    const { dataUrl, storyId, pageNumber } = req.body;
    
    if (!dataUrl || !storyId || pageNumber === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const filePath = await imageStorage.saveImageFromDataUrl(dataUrl, storyId, pageNumber);
    res.json({ filePath });
  } catch (error) {
    console.error('Error saving image:', error);
    res.status(500).json({ error: 'Failed to save image' });
  }
});

app.delete('/api/images/:filename', async (req, res) => {
  try {
    const { filename } = req.params;
    await imageStorage.deleteImage(`/story-images/${filename}`);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting image:', error);
    res.status(500).json({ error: 'Failed to delete image' });
  }
});

app.post('/api/images/save-multiple', async (req, res) => {
  try {
    const { images, storyId } = req.body;
    
    if (!images || !Array.isArray(images) || !storyId) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const results = await Promise.all(
      images.map(async ({ dataUrl, pageNumber }) => ({
        pageNumber,
        filePath: await imageStorage.saveImageFromDataUrl(dataUrl, storyId, pageNumber)
      }))
    );

    res.json({ results });
  } catch (error) {
    console.error('Error saving multiple images:', error);
    res.status(500).json({ error: 'Failed to save images' });
  }
});

// Story API Routes
app.post('/api/stories', async (req, res) => {
  try {
    const { userId, storyData } = req.body;
    
    if (!userId || !storyData) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const storyService = new StoryService(userId);
    const storyId = await storyService.saveStory(userId, storyData);
    
    res.json({ storyId });
  } catch (error) {
    console.error('Error saving story:', error);
    res.status(500).json({ error: 'Failed to save story' });
  }
});

app.get('/api/stories/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const storyService = new StoryService(userId);
    const stories = await storyService.getUserStories(userId);
    
    res.json({ stories });
  } catch (error) {
    console.error('Error fetching stories:', error);
    res.status(500).json({ error: 'Failed to fetch stories' });
  }
});

app.get('/api/stories/story/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.query;
    
    const storyService = new StoryService(userId);
    const story = await storyService.getStoryById(id);
    
    if (!story) {
      return res.status(404).json({ error: 'Story not found' });
    }
    
    res.json({ story });
  } catch (error) {
    console.error('Error fetching story:', error);
    res.status(500).json({ error: 'Failed to fetch story' });
  }
});

app.delete('/api/stories/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.query;
    
    const storyService = new StoryService(userId);
    const result = await storyService.deleteStory(id);
    
    res.json(result);
  } catch (error) {
    console.error('Error deleting story:', error);
    res.status(500).json({ error: 'Failed to delete story' });
  }
});

// Payment API Routes

// Get user's story credit balance
app.get('/api/user/:userId/credits', async (req, res) => {
  try {
    const { userId } = req.params;
    const result = await PaymentService.getUserCredits(userId);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(400).json({ error: result.error });
    }
  } catch (error) {
    console.error('Error fetching user credits:', error);
    res.status(500).json({ error: 'Failed to fetch user credits' });
  }
});

// Consume one story credit
app.post('/api/user/:userId/consume-credit', async (req, res) => {
  try {
    const { userId } = req.params;
    const result = await PaymentService.consumeStoryCredit(userId);
    
    if (result.success) {
      res.json({ success: true });
    } else {
      res.status(400).json({ error: result.error });
    }
  } catch (error) {
    console.error('Error consuming story credit:', error);
    res.status(500).json({ error: 'Failed to consume story credit' });
  }
});

// Get available story credit products
app.get('/api/payments/products', async (req, res) => {
  try {
    const result = await PaymentService.getProducts();
    
    if (result.success) {
      res.json({ products: result.products });
    } else {
      res.status(400).json({ error: result.error });
    }
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// Create checkout session for story credits
app.post('/api/payments/checkout', async (req, res) => {
  try {
    const { userId, productId, quantity, successUrl, cancelUrl } = req.body;
    
    if (!userId || !productId) {
      return res.status(400).json({ error: 'Missing required fields: userId, productId' });
    }

    const result = await PaymentService.createCheckoutSession(userId, {
      product_id: productId,
      quantity: quantity || 1,
      success_url: successUrl || `${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment/success`,
      cancel_url: cancelUrl || `${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment/cancel`
    });
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(400).json({ error: result.error });
    }
  } catch (error) {
    console.error('Error creating checkout session:', error);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
});

// DodoPayments webhook endpoint
app.post('/api/webhooks/dodopayments', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const webhookSecret = process.env.DODO_PAYMENTS_WEBHOOK_SECRET;
    
    if (!webhookSecret) {
      console.error('Missing webhook secret');
      return res.status(401).json({ error: 'Webhook secret not configured' });
    }

    // Verify webhook signature using standardwebhooks
    const wh = new Webhook(webhookSecret);
    
    // Ensure payload is a Buffer or string
    let payload;
    if (Buffer.isBuffer(req.body)) {
      payload = req.body;
    } else if (typeof req.body === 'string') {
      payload = req.body;
    } else {
      payload = Buffer.from(JSON.stringify(req.body));
    }
    
    // Extract required headers for webhook verification
    const webhookHeaders = {
      "webhook-id": req.headers["webhook-id"],
      "webhook-timestamp": req.headers["webhook-timestamp"],
      "webhook-signature": req.headers["webhook-signature"]
    };
    
    wh.verify(payload, webhookHeaders);

    // Parse the event from the verified payload
    const payloadString = Buffer.isBuffer(payload) ? payload.toString() : payload;
    const event = JSON.parse(payloadString);
    
    const result = await PaymentService.handleWebhook(event);
    
    if (result.success) {
      res.json({ received: true });
    } else {
      console.error('Webhook processing failed:', result);
      res.status(400).json({ error: result.error || 'Unknown error' });
    }
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(400).json({ error: 'Invalid webhook payload' });
  }
});

// PDF Generation API Route
app.post('/api/stories/:storyId/generate-pdf', async (req, res) => {
  try {
    const { storyId } = req.params;
    const { userId, cookies } = req.body;
    
    console.log(`PDF generation requested for story: ${storyId}, user: ${userId}`);
    console.log('Received cookies:', cookies?.length || 0, 'cookies');
    
    // Validate story exists and user has access
    const storyService = new StoryService();
    const story = await storyService.getStoryById(storyId);
    
    if (!story) {
      console.error('Story not found:', storyId);
      return res.status(404).json({ error: 'Story not found' });
    }
    
    // Import and use PDF generation service
    const { PDFGenerationService } = await import('./pdfGenerationService.js');
    const pdfService = new PDFGenerationService();
    
    console.log('Starting PDF generation...');
    const pdfBuffer = await pdfService.generateStoryPDF(storyId, story, cookies);
    
    // Set headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${story.title.replace(/[^a-z0-9]/gi, '_')}.pdf"`);
    res.setHeader('Content-Length', pdfBuffer.length);
    
    console.log(`PDF generated successfully for story: ${story.title}`);
    res.send(Buffer.from(pdfBuffer));
    
  } catch (error) {
    console.error('PDF generation failed:', error);
    res.status(500).json({ 
      error: 'PDF generation failed', 
      details: error.message 
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});