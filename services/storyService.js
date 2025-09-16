import { ImageStorageService } from './imageStorageService.js';

export class StoryService {
  constructor(db, userId) {
    this.db = db;
    this.userId = userId;
    this.imageStorage = new ImageStorageService();
  }

  async saveStory(clerkUserId, storyData) {
    try {
      console.log('Saving story for Clerk user:', clerkUserId);
      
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
          userId: user.id,
        }
      });

      const pagesWithStoredImages = await Promise.all(
        storyData.pages.map(async (page) => {
          let imageUrl = page.imageUrl;
          
          if (imageUrl && imageUrl.startsWith('data:')) {
            try {
              imageUrl = await this.imageStorage.saveImageFromDataUrl(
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
      const user = await this.db.user.findUnique({
        where: { clerkId: clerkUserId }
      });
      
      if (!user) {
        return [];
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
          .map(page => this.imageStorage.deleteImage(page.imageUrl));
        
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