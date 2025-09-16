import { Router } from 'express';
import { StoryService } from '../services/storyService.js';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const { userId, storyData } = req.body;
    
    if (!userId || !storyData) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const storyService = new StoryService(req.db, userId);
    const storyId = await storyService.saveStory(userId, storyData);
    
    res.json({ storyId });
  } catch (error) {
    console.error('Error saving story:', error);
    res.status(500).json({ error: 'Failed to save story' });
  }
});

router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const storyService = new StoryService(req.db, userId);
    const stories = await storyService.getUserStories(userId);
    
    res.json({ stories });
  } catch (error) {
    console.error('Error fetching stories:', error);
    res.status(500).json({ error: 'Failed to fetch stories' });
  }
});

router.get('/story/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.query;
    
    const storyService = new StoryService(req.db, userId);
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

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.query;
    
    const storyService = new StoryService(req.db, userId);
    const result = await storyService.deleteStory(id);
    
    res.json(result);
  } catch (error) {
    console.error('Error deleting story:', error);
    res.status(500).json({ error: 'Failed to delete story' });
  }
});

router.post('/:storyId/generate-pdf', async (req, res) => {
  try {
    const { storyId } = req.params;
    const { userId, cookies } = req.body;
    
    console.log(`PDF generation requested for story: ${storyId}, user: ${userId}`);
    console.log('Received cookies:', cookies?.length || 0, 'cookies');
    
    const storyService = new StoryService(req.db);
    const story = await storyService.getStoryById(storyId);
    
    if (!story) {
      console.error('Story not found:', storyId);
      return res.status(404).json({ error: 'Story not found' });
    }
    
    const { PDFGenerationService } = await import('../pdfGenerationService.js');
    const pdfService = new PDFGenerationService();
    
    console.log('Starting PDF generation...');
    const pdfBuffer = await pdfService.generateStoryPDF(storyId, story, cookies);
    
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

export default router;