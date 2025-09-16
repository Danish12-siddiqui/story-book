import { writeFile, mkdir, unlink, access } from 'fs/promises';
import { join } from 'path';
import { randomUUID } from 'crypto';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export class ImageStorageService {
  constructor(baseDir = 'public/story-images') {
    this.storageDir = join(dirname(__dirname), baseDir);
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