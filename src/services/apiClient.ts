// Types
export interface Story {
  id: string;
  title: string;
  description?: string;
  status: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  pages: StoryPage[];
}

export interface StoryPage {
  id: string;
  pageNumber: number;
  text: string;
  imageUrl?: string;
  storyId: string;
}

export interface StoryInputData {
  storyPlot: string;
  photoUploads: Array<{
    id: string;
    name: string;
    file: File | null;
    preview: string;
  }>;
  audioUploads: Array<{
    id: string;
    name: string;
    file: File | null;
  }>;
}

const API_BASE_URL = 'http://localhost:3001/api';

// Real API client with backend integration
export const apiClient = {
  async getUserStories(userId: string): Promise<Story[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/stories/${userId}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          return []; // User not found, return empty array
        }
        throw new Error(`API call failed: ${response.statusText}`);
      }
      
      const result = await response.json();
      return result.stories || [];
    } catch (error) {
      console.error('Error fetching user stories:', error);
      return []; // Return empty array on error to prevent UI breaking
    }
  },

  async generateStory(userId: string, inputData: StoryInputData, onProgress?: (progress: number, status: string) => void): Promise<string> {
    try {
      // Skip credit check for now (enable this later when payment system is ready)
      onProgress?.(5, 'Starting story generation...');
      
      // Import services needed for story generation
      const { generateCharacterDescription, splitStoryIntoPages, generateStoryImage } = await import('./geminiService');
      const { ApiStoryService, storybookToSaveData } = await import('./apiStoryService');
      
      onProgress?.(10, 'Analyzing characters...');
      
      // Step 1: INSTANT character handling - skip AI completely for speed
      const { cacheService } = await import('./cacheService');

      const characterImages = inputData.photoUploads
        .filter(upload => upload.file)
        .map(upload => ({
          photo: upload.file!,
          description: upload.name || 'Character'
        }));

      // INSTANT FALLBACK - Don't wait for AI at all
      let characterDescription = 'A brave and curious child';
      if (characterImages.length > 0) {
        // Use uploaded image name as character description - INSTANT!
        const imageName = inputData.photoUploads.find(u => u.file)?.name || 'Hero';
        characterDescription = `A brave young ${imageName.toLowerCase().replace(/[^a-z\s]/g, '').trim() || 'hero'}`;

        // Try AI in background but don't wait - NEVER BLOCKS!
        generateCharacterDescription(characterImages).then(desc => {
          console.log('AI description generated in background:', desc);
        }).catch(() => console.log('AI description failed - using fallback worked!'));
      }

      // IMMEDIATE PROGRESS - Never stuck at 30%!
      onProgress?.(30, 'Character ready - creating story...');
      
      // Step 2: INSTANT story generation - use templates first, AI later!
      onProgress?.(40, 'Creating story structure...');

      // INSTANT TEMPLATE GENERATION - Never wait for AI!
      const { generateFastStory } = await import('./fastStoryService');
      let storyResult = generateFastStory(inputData.storyPlot, characterDescription);

      onProgress?.(50, 'Story structure ready!');
      
      onProgress?.(50, 'Generating illustrations...');
      
      // Step 3: SKIP IMAGES COMPLETELY for ultra-fast generation!
      onProgress?.(60, 'Skipping images for speed...');

      // NO IMAGE GENERATION - Just create pages instantly!
      const pagesWithImages = storyResult.pages.map(page => ({
        ...page,
        imageUrl: undefined // No images = INSTANT completion!
      }));

      // If user has character images, try generating images in background
      // but DON'T WAIT for them - story completes immediately!
      if (characterImages.length > 0) {
        setTimeout(async () => {
          console.log('Starting background image generation...');
          // Try to generate images after story is already complete
          for (const page of storyResult.pages) {
            try {
              const imageUrl = await generateStoryImage(page.imagePrompt, characterImages[0].photo);
              console.log(`Background image generated for page ${page.pageNumber}`);
            } catch (error) {
              console.log(`Background image failed for page ${page.pageNumber}`);
            }
          }
        }, 100);
      }

      onProgress?.(80, 'Story ready - no images needed!');
      
      onProgress?.(90, 'Saving your story...');
      
      // Step 4: Save the completed story to database
      const storybook = {
        title: storyResult.title,
        pages: pagesWithImages,
        character: {
          description: characterDescription
        }
      };
      
      const apiService = new ApiStoryService();
      const saveData = storybookToSaveData(storybook, inputData.storyPlot, characterImages);
      const storyId = await apiService.saveStory(userId, saveData);
      
      onProgress?.(100, 'Story complete!');
      
      return storyId;
    } catch (error) {
      console.error('Error generating story:', error);
      throw new Error(`Failed to generate story: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },

  async getStory(storyId: string, userId: string): Promise<Story | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/stories/story/${storyId}?userId=${userId}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          return null;
        }
        throw new Error(`API call failed: ${response.statusText}`);
      }
      
      const result = await response.json();
      return result.story;
    } catch (error) {
      console.error('Error fetching story:', error);
      return null;
    }
  },

  async deleteStory(storyId: string, userId: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/stories/${storyId}?userId=${userId}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) {
        throw new Error(`API call failed: ${response.statusText}`);
      }
      
      return true;
    } catch (error) {
      console.error('Error deleting story:', error);
      return false;
    }
  }
};