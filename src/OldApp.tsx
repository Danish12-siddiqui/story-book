import React, { useState } from 'react';
import { AppState, CharacterImage, Storybook } from './types';
import { useStoryGenerator } from './hooks/useStoryGenerator';
import WelcomeScreen from './components/WelcomeScreen';
import StoryInputScreen from './components/StoryInputScreen';
import CharacterSetupScreen from './components/CharacterSetupScreen';
import GenerationScreen from './components/GenerationScreen';
import StorybookReader from './components/StorybookReader';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.WELCOME);
  const [storyText, setStoryText] = useState<string>('');
  const [characterImages, setCharacterImages] = useState<CharacterImage[]>([]);
  const [storybook, setStorybook] = useState<Storybook | null>(null);

  const { isGenerating, progress, generateStorybook } = useStoryGenerator();

  const handleStart = () => setAppState(AppState.STORY_INPUT);

  const handleStorySubmit = (text: string) => {
    setStoryText(text);
    setAppState(AppState.CHARACTER_SETUP);
  };

  const handleCharacterSubmit = async (photos: CharacterImage[]) => {
    setCharacterImages(photos);
    setAppState(AppState.GENERATING);
    const result = await generateStorybook(storyText, photos);
    if (result) {
      setStorybook(result);
      setAppState(AppState.VIEWING_STORY);
    } else {
      console.error('There was an error generating your storybook. Please try again.');
      setAppState(AppState.CHARACTER_SETUP);
    }
  };

  const handleRestart = () => {
    setStoryText('');
    setCharacterImages([]);
    setStorybook(null);
    setAppState(AppState.WELCOME);
  };
  
  const renderContent = () => {
    switch (appState) {
      case AppState.WELCOME:
        return <WelcomeScreen onStart={handleStart} />;
      case AppState.STORY_INPUT:
        return <StoryInputScreen onSubmit={handleStorySubmit} />;
      case AppState.CHARACTER_SETUP:
        return <CharacterSetupScreen onSubmit={handleCharacterSubmit} />;
      case AppState.GENERATING:
        return <GenerationScreen progress={progress} />;
      case AppState.VIEWING_STORY:
        return storybook && <StorybookReader storybook={storybook} onRestart={handleRestart} />;
      default:
        return <WelcomeScreen onStart={handleStart} />;
    }
  };

  return (
    <div className="bg-cream-100 min-h-screen text-gray-800 flex flex-col items-center justify-center p-4 transition-all duration-500">
      <div className="w-full max-w-4xl mx-auto">
        {renderContent()}
      </div>
    </div>
  );
};

export default App;
