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

// Mock API client for now
export const apiClient = {
  async getUserStories(userId: string): Promise<Story[]> {
    // This would normally make an API call
    // For now, return empty array to prevent errors
    return [];
  },

  async createStory(storyData: any): Promise<Story> {
    // Mock implementation
    throw new Error('Not implemented yet');
  },

  async getStory(storyId: string): Promise<Story | null> {
    // Mock implementation
    throw new Error('Not implemented yet');
  }
};