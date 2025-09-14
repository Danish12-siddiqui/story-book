export enum AppState {
  WELCOME,
  STORY_INPUT,
  CHARACTER_SETUP,
  GENERATING,
  VIEWING_STORY,
}

export interface CharacterImage {
  photo: File;
  description: string;
}

export interface Character {
  photos: CharacterImage[];
  description: string; // This is the AI-generated composite description
}

export interface StoryPage {
  pageNumber: number;
  text: string;
  imagePrompt: string;
  imageUrl?: string;
}

export interface Storybook {
  title: string;
  pages: StoryPage[];
  character: Character;
}
