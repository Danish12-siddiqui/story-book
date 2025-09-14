import { Storybook, CharacterImage } from '../types';

export interface SaveStoryData {
  title: string;
  originalText: string;
  pages: {
    pageNumber: number;
    text: string;
    imagePrompt: string;
    imageUrl?: string;
  }[];
  characters: {
    name: string;
    description: string;
    imagePrompt?: string;
    photos: {
      filename: string;
      description?: string;
    }[];
  }[];
}

export class ApiStoryService {
  private apiUrl: string;

  constructor(apiUrl: string = 'http://localhost:3001/api') {
    this.apiUrl = apiUrl;
  }

  async saveStory(userId: string, storyData: SaveStoryData): Promise<string> {
    try {
      const response = await fetch(`${this.apiUrl}/stories`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          storyData
        })
      });

      if (!response.ok) {
        throw new Error(`API call failed: ${response.statusText}`);
      }

      const result = await response.json();
      return result.storyId;
    } catch (error) {
      console.error('Error saving story via API:', error);
      throw new Error('Failed to save story');
    }
  }

  async getUserStories(userId: string) {
    try {
      const response = await fetch(`${this.apiUrl}/stories/${userId}`);

      if (!response.ok) {
        throw new Error(`API call failed: ${response.statusText}`);
      }

      const result = await response.json();
      return result.stories;
    } catch (error) {
      console.error('Error fetching stories via API:', error);
      throw new Error('Failed to fetch stories');
    }
  }

  async getStoryById(storyId: string, userId: string) {
    try {
      const response = await fetch(`${this.apiUrl}/stories/story/${storyId}?userId=${userId}`);

      if (!response.ok) {
        if (response.status === 404) {
          return null;
        }
        throw new Error(`API call failed: ${response.statusText}`);
      }

      const result = await response.json();
      return result.story;
    } catch (error) {
      console.error('Error fetching story via API:', error);
      throw new Error('Failed to fetch story');
    }
  }

  async deleteStory(storyId: string, userId: string) {
    try {
      const response = await fetch(`${this.apiUrl}/stories/${storyId}?userId=${userId}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error(`API call failed: ${response.statusText}`);
      }

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error deleting story via API:', error);
      throw new Error('Failed to delete story');
    }
  }
}

// Helper function to convert Storybook type to SaveStoryData
export function storybookToSaveData(
  storybook: Storybook, 
  originalText: string,
  characterImages: CharacterImage[]
): SaveStoryData {
  return {
    title: storybook.title,
    originalText: originalText,
    pages: storybook.pages.map(page => ({
      pageNumber: page.pageNumber,
      text: page.text,
      imagePrompt: page.imagePrompt,
      imageUrl: page.imageUrl
    })),
    characters: [{
      name: storybook.character.description.split(' ')[0] || 'Character',
      description: storybook.character.description,
      imagePrompt: storybook.character.description,
      photos: characterImages.map(img => ({
        filename: img.photo.name,
        description: img.description
      }))
    }]
  };
}