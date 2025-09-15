import React, { useState } from 'react';
import StoryInputScreen from './StoryInputScreen';
import StoryGenerationScreen from './StoryGenerationScreen';

enum StoryCreationStep {
  INPUT = 'input',
  GENERATING = 'generating',
  COMPLETE = 'complete'
}

const StoryCreator: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<StoryCreationStep>(StoryCreationStep.INPUT);
  const [storyData, setStoryData] = useState<any>(null);

  const handleStorySubmit = (data: any) => {
    setStoryData(data);
    setCurrentStep(StoryCreationStep.GENERATING);
  };

  const handleGenerationComplete = () => {
    setCurrentStep(StoryCreationStep.COMPLETE);
    // Here you could navigate to the story viewer or show completion message
    console.log('Story generation complete!', storyData);
  };

  switch (currentStep) {
    case StoryCreationStep.INPUT:
      return <StoryInputScreen onSubmit={handleStorySubmit} />;
    
    case StoryCreationStep.GENERATING:
      return <StoryGenerationScreen onComplete={handleGenerationComplete} />;
    
    case StoryCreationStep.COMPLETE:
      return (
        <div className="min-h-screen bg-cream flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-text-primary mb-4">Story Complete!</h1>
            <p className="text-text-secondary">Your magical story has been created.</p>
          </div>
        </div>
      );
    
    default:
      return <StoryInputScreen onSubmit={handleStorySubmit} />;
  }
};

export default StoryCreator;