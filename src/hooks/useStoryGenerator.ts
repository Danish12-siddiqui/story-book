import { useState, useCallback } from 'react';
import { Storybook, Character, CharacterImage } from '../types';
import * as geminiService from '../services/geminiService';

const progressMessages = [
  "Warming up the magic ink...",
  "Analyzing your hero's photos...",
  "Dreaming up a title...",
  "Turning words into worlds...",
  "Painting the first scene with pixels...",
  "Coloring in the adventure...",
  "Adding a dash of starlight...",
  "Illustrating a new chapter...",
  "Giving the characters a voice...",
  "Binding the pages together...",
  "Your storybook is almost ready!",
];

export const useStoryGenerator = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState('');

  const generateStorybook = useCallback(async (storyText: string, characterImages: CharacterImage[]): Promise<Storybook | null> => {
    setIsGenerating(true);
    let currentMessageIndex = 0;
    const progressInterval = setInterval(() => {
        setProgress(progressMessages[currentMessageIndex % progressMessages.length]);
        currentMessageIndex++;
    }, 2000);

    try {
      setProgress("Analyzing your photos to create a character...");
      const characterDescription = await geminiService.generateCharacterDescription(characterImages);
      
      const character: Character = {
        photos: characterImages,
        description: characterDescription,
      };

      setProgress("Breaking your story into pages...");
      const storyData = await geminiService.splitStoryIntoPages(storyText, character.description);

      if (!storyData || !Array.isArray(storyData.pages) || storyData.pages.length === 0) {
        console.error('Invalid or empty pages array from story splitting service:', storyData);
        throw new Error('The AI could not create pages from your story. Please try making it longer or more detailed.');
      }
      
      const { title, pages: storyPages } = storyData;

      if (!characterImages || characterImages.length === 0 || !characterImages[0].photo) {
        throw new Error("No character image available to generate illustrations.");
      }
      const baseImage = characterImages[0].photo;

      setProgress(`Found ${storyPages.length} pages. Generating images...`);
      const pagesWithImages = await Promise.all(
        storyPages.map(async (page, index) => {
          setProgress(`Illustrating page ${index + 1} of ${storyPages.length}...`);
          const imageUrl = await geminiService.generateStoryImage(page.imagePrompt, baseImage);
          return { ...page, imageUrl };
        })
      );

      const storybook: Storybook = {
        title,
        pages: pagesWithImages,
        character,
      };

      return storybook;
    } catch (error) {
      console.error("Failed to generate storybook:", error);
      return null;
    } finally {
      setIsGenerating(false);
      setProgress('');
      clearInterval(progressInterval);
    }
  }, []);

  return { isGenerating, progress, generateStorybook };
};