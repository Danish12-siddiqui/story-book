import { Router } from 'express';
import { ImageStorageService } from '../services/imageStorageService.js';

const router = Router();
const imageStorage = new ImageStorageService();

router.post('/save', async (req, res) => {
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

router.delete('/:filename', async (req, res) => {
  try {
    const { filename } = req.params;
    await imageStorage.deleteImage(`/story-images/${filename}`);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting image:', error);
    res.status(500).json({ error: 'Failed to delete image' });
  }
});

router.post('/save-multiple', async (req, res) => {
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

export default router;