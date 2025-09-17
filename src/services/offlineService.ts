// Offline Storage Service for Stories
export interface OfflineStory {
  id: string;
  title: string;
  pages: Array<{
    id: string;
    pageNumber: number;
    text: string;
    imageUrl?: string;
    cachedImageData?: string; // Base64 image data
  }>;
  cachedAt: number;
  userId: string;
  description?: string;
}

class OfflineStorageService {
  private readonly STORAGE_KEY = 'offline_stories';
  private readonly MAX_STORAGE_SIZE = 50 * 1024 * 1024; // 50MB limit

  // Get all offline stories for a user
  getOfflineStories(userId: string): OfflineStory[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (!stored) return [];

      const allStories: OfflineStory[] = JSON.parse(stored);
      return allStories.filter(story => story.userId === userId);
    } catch (error) {
      console.error('Failed to get offline stories:', error);
      return [];
    }
  }

  // Save story for offline reading
  async saveStoryOffline(story: any, userId: string): Promise<boolean> {
    try {
      // Convert images to base64 for offline storage
      const offlineStory: OfflineStory = {
        id: story.id,
        title: story.title,
        userId,
        description: story.description,
        cachedAt: Date.now(),
        pages: await Promise.all(
          story.pages.map(async (page: any) => {
            let cachedImageData: string | undefined;

            if (page.imageUrl) {
              try {
                // Convert image to base64 for offline storage
                const response = await fetch(page.imageUrl);
                const blob = await response.blob();
                cachedImageData = await this.blobToBase64(blob);
              } catch (error) {
                console.warn(`Failed to cache image for page ${page.pageNumber}:`, error);
              }
            }

            return {
              id: page.id,
              pageNumber: page.pageNumber,
              text: page.text,
              imageUrl: page.imageUrl,
              cachedImageData
            };
          })
        )
      };

      // Check storage size before saving
      const currentStories = this.getAllOfflineStories();
      const existingIndex = currentStories.findIndex(s => s.id === story.id);

      if (existingIndex >= 0) {
        currentStories[existingIndex] = offlineStory;
      } else {
        currentStories.push(offlineStory);
      }

      // Check if we're within storage limits
      const storageSize = new Blob([JSON.stringify(currentStories)]).size;
      if (storageSize > this.MAX_STORAGE_SIZE) {
        throw new Error('Storage limit exceeded');
      }

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(currentStories));

      // Cache in service worker too
      if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        const channel = new MessageChannel();
        navigator.serviceWorker.controller.postMessage(
          { type: 'CACHE_STORY', story: offlineStory },
          [channel.port2]
        );
      }

      return true;
    } catch (error) {
      console.error('Failed to save story offline:', error);
      return false;
    }
  }

  // Get specific offline story
  getOfflineStory(storyId: string, userId: string): OfflineStory | null {
    const stories = this.getOfflineStories(userId);
    return stories.find(story => story.id === storyId) || null;
  }

  // Remove story from offline storage
  removeOfflineStory(storyId: string, userId: string): boolean {
    try {
      const allStories = this.getAllOfflineStories();
      const filteredStories = allStories.filter(
        story => !(story.id === storyId && story.userId === userId)
      );

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredStories));
      return true;
    } catch (error) {
      console.error('Failed to remove offline story:', error);
      return false;
    }
  }

  // Check if story is available offline
  isStoryOffline(storyId: string, userId: string): boolean {
    const story = this.getOfflineStory(storyId, userId);
    return story !== null;
  }

  // Get storage usage info
  getStorageInfo(): { used: number; max: number; percentage: number } {
    const stories = this.getAllOfflineStories();
    const used = new Blob([JSON.stringify(stories)]).size;
    const percentage = (used / this.MAX_STORAGE_SIZE) * 100;

    return { used, max: this.MAX_STORAGE_SIZE, percentage };
  }

  // Clear all offline stories for a user
  clearOfflineStories(userId: string): boolean {
    try {
      const allStories = this.getAllOfflineStories();
      const otherUserStories = allStories.filter(story => story.userId !== userId);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(otherUserStories));
      return true;
    } catch (error) {
      console.error('Failed to clear offline stories:', error);
      return false;
    }
  }

  // Helper methods
  private getAllOfflineStories(): OfflineStory[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to get all offline stories:', error);
      return [];
    }
  }

  private blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  // Format storage size for display
  formatStorageSize(bytes: number): string {
    const units = ['B', 'KB', 'MB', 'GB'];
    let size = bytes;
    let unitIndex = 0;

    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }

    return `${size.toFixed(1)} ${units[unitIndex]}`;
  }
}

export const offlineStorage = new OfflineStorageService();