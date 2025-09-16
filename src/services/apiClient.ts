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
      // Check if user has available story credits before generation
      onProgress?.(5, 'Checking story credits...');
      
      const creditsResponse = await fetch(`${API_BASE_URL}/user/${userId}/credits`);
      if (!creditsResponse.ok) {
        throw new Error('Failed to check story credits');
      }
      
      const creditsData = await creditsResponse.json();
      if (!creditsData.success || creditsData.totalCredits <= 0) {
        throw new Error('No story credits available. Please purchase credits to create a story.');
      }
      
      // Consume one story credit before generation
      const consumeResponse = await fetch(`${API_BASE_URL}/user/${userId}/consume-credit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (!consumeResponse.ok) {
        throw new Error('Failed to consume story credit');
      }
      
      // Import services needed for story generation
      const { generateCharacterDescription, splitStoryIntoPages, generateStoryImage } = await import('./geminiService');
      const { ApiStoryService, storybookToSaveData } = await import('./apiStoryService');
      
      onProgress?.(10, 'Analyzing characters...');
      
      // Step 1: Generate character description from uploaded photos
      const characterImages = inputData.photoUploads
        .filter(upload => upload.file)
        .map(upload => ({
          photo: upload.file!,
          description: upload.name || 'Character'
        }));
      
      let characterDescription = 'A brave and curious child';
      if (characterImages.length > 0) {
        characterDescription = await generateCharacterDescription(characterImages);
      }
      
      onProgress?.(30, 'Creating story structure...');
      
      // Step 2: Split story into pages with AI
      const storyResult = await splitStoryIntoPages(inputData.storyPlot, characterDescription);
      
      onProgress?.(50, 'Generating illustrations...');
      
      // Step 3: Generate images for each page (if character images provided)
      const pagesWithImages = await Promise.all(
        storyResult.pages.map(async (page, index) => {
          onProgress?.(50 + (index / storyResult.pages.length) * 40, `Illustrating page ${index + 1}...`);
          
          let imageUrl = undefined;
          if (characterImages.length > 0 && characterImages[0].photo) {
            try {
              imageUrl = await generateStoryImage(page.imagePrompt, characterImages[0].photo);
            } catch (error) {
              console.warn(`Failed to generate image for page ${page.pageNumber}:`, error);
            }
          }
          
          return {
            ...page,
            imageUrl
          };
        })
      );
      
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