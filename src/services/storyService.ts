import { PrismaClient } from '@prisma/client';
import { enhance } from '@zenstackhq/runtime';
import { Storybook, CharacterImage } from '../types';
import { ImageStorageService } from './imageStorageService';

const prisma = new PrismaClient();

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

export class StoryService {
  private db: ReturnType<typeof enhance>;
  private imageStorage: ImageStorageService;

  constructor(userId?: string) {
    // Enhance Prisma client with ZenStack for access control
    this.db = enhance(prisma, { user: { id: userId } });
    this.imageStorage = new ImageStorageService();
  }

  async saveStory(userId: string, storyData: SaveStoryData): Promise<string> {
    try {
      // First create the story record to get an ID
      const savedStory = await this.db.story.create({
        data: {
          title: storyData.title,
          originalText: storyData.originalText,
          status: 'completed',
          userId: userId,
        }
      });

      // Save images to disk if they are data URLs
      const pagesWithStoredImages = await Promise.all(
        storyData.pages.map(async (page) => {
          let imageUrl = page.imageUrl;
          
          // If it's a data URL, save to disk
          if (imageUrl && imageUrl.startsWith('data:')) {
            try {
              imageUrl = await this.imageStorage.saveImageFromDataUrl(
                imageUrl, 
                savedStory.id, 
                page.pageNumber
              );
            } catch (error) {
              console.warn('Failed to save image to disk:', error);
              // Keep the data URL as fallback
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

      // Update the story with pages and characters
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

      console.log('Story saved successfully with images:', updatedStory.id);
      return updatedStory.id;
    } catch (error) {
      console.error('Error saving story:', error);
      throw new Error('Failed to save story');
    }
  }

  async getUserStories(userId: string) {
    try {
      const stories = await this.db.story.findMany({
        where: {
          userId: userId
        },
        include: {
          pages: {
            orderBy: {
              pageNumber: 'asc'
            }
          },
          characters: {
            include: {
              photos: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      return stories;
    } catch (error) {
      console.error('Error fetching user stories:', error);
      throw new Error('Failed to fetch stories');
    }
  }

  async getStoryById(storyId: string) {
    try {
      const story = await this.db.story.findUnique({
        where: {
          id: storyId
        },
        include: {
          pages: {
            orderBy: {
              pageNumber: 'asc'
            }
          },
          characters: {
            include: {
              photos: true
            }
          }
        }
      });

      return story;
    } catch (error) {
      console.error('Error fetching story:', error);
      throw new Error('Failed to fetch story');
    }
  }

  async deleteStory(storyId: string) {
    try {
      // Get story with pages to find image files to delete
      const story = await this.db.story.findUnique({
        where: { id: storyId },
        include: { pages: true }
      });

      if (story) {
        // Delete image files from disk
        const deleteImagePromises = story.pages
          .filter(page => page.imageUrl && !page.imageUrl.startsWith('data:'))
          .map(page => this.imageStorage.deleteImage(page.imageUrl!));
        
        await Promise.allSettled(deleteImagePromises);
      }

      // Delete story from database (cascades to pages and characters)
      await this.db.story.delete({
        where: { id: storyId }
      });
      
      console.log('Story and images deleted successfully:', storyId);
    } catch (error) {
      console.error('Error deleting story:', error);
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