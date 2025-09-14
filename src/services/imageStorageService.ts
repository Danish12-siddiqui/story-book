export class ImageStorageService {
  private apiUrl: string;

  constructor(apiUrl: string = 'http://localhost:3001/api') {
    this.apiUrl = apiUrl;
  }

  /**
   * Save a base64 data URL to disk via API and return the file path
   */
  async saveImageFromDataUrl(dataUrl: string, storyId: string, pageNumber: number): Promise<string> {
    try {
      const response = await fetch(`${this.apiUrl}/images/save`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          dataUrl,
          storyId,
          pageNumber
        })
      });

      if (!response.ok) {
        throw new Error(`API call failed: ${response.statusText}`);
      }

      const result = await response.json();
      return result.filePath;
    } catch (error) {
      console.error('Error saving image via API:', error);
      throw new Error('Failed to save image');
    }
  }

  /**
   * Save multiple images for a story
   */
  async saveStoryImages(
    storyId: string, 
    imageDataUrls: { pageNumber: number; dataUrl: string }[]
  ): Promise<{ pageNumber: number; filePath: string }[]> {
    try {
      const response = await fetch(`${this.apiUrl}/images/save-multiple`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          images: imageDataUrls,
          storyId
        })
      });

      if (!response.ok) {
        throw new Error(`API call failed: ${response.statusText}`);
      }

      const result = await response.json();
      return result.results;
    } catch (error) {
      console.error('Error saving multiple images via API:', error);
      throw new Error('Failed to save images');
    }
  }

  /**
   * Delete an image file via API
   */
  async deleteImage(filePath: string): Promise<void> {
    try {
      // Extract filename from web path
      const filename = filePath.replace('/story-images/', '');
      
      const response = await fetch(`${this.apiUrl}/images/${filename}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        console.warn('Failed to delete image via API:', response.statusText);
      }
    } catch (error) {
      console.warn('Failed to delete image file:', filePath, error);
      // Don't throw - image might already be deleted or moved
    }
  }

  /**
   * Delete all images for a story
   */
  async deleteStoryImages(storyId: string): Promise<void> {
    // For now, we'd need to track which files belong to which story
    // This could be improved with a proper file index
    console.log('Story images cleanup needed for story:', storyId);
    // TODO: Implement proper cleanup based on storyId pattern
  }

  /**
   * Convert data URL to web-accessible URL (for existing base64 images)
   */
  static dataUrlToWebUrl(dataUrl: string): string {
    // For now, return the data URL as-is since browsers can display it
    // In production, you'd want to convert all existing data URLs to files
    return dataUrl;
  }
}