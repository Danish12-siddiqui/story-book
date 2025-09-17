import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';
import StoryInputScreen from './StoryInputScreen';
import StoryGenerationScreen from './StoryGenerationScreen';
import { apiClient, StoryInputData } from '../services/apiClient';

enum StoryCreationStep {
  INPUT = 'input',
  GENERATING = 'generating',
  COMPLETE = 'complete'
}

const StoryCreator: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const [currentStep, setCurrentStep] = useState<StoryCreationStep>(StoryCreationStep.INPUT);
  const [storyData, setStoryData] = useState<StoryInputData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleStorySubmit = (data: StoryInputData) => {
    console.log('🚀🚀🚀 STORY CREATOR handleStorySubmit called!', data);
    console.log('🔑 User:', user);
    console.log('🔑 User ID:', user?.id);
    console.log('📊 Current step before:', currentStep);

    if (!user?.id) {
      console.error('❌ User not logged in!');
      setError('You must be logged in to create a story');
      alert('You must be logged in to create a story. Please sign in first.');
      return;
    }

    console.log('✅ User is logged in, starting story generation...');
    console.log('📊 Setting step to GENERATING');
    setError(null);
    setStoryData(data);
    setCurrentStep(StoryCreationStep.GENERATING);
    console.log('📊 Step should now be GENERATING');
  };

  const handleGenerationComplete = useCallback(() => {
    setCurrentStep(StoryCreationStep.COMPLETE);
    // Redirect to library after a short delay so users can see they completed the story
    setTimeout(() => {
      navigate('/library?show=library');
    }, 2000);
  }, [navigate]);
  
  const handleGenerationError = useCallback((errorMessage: string) => {
    // Check if the error is about credits
    if (errorMessage.includes('credit') || errorMessage.includes('No story credits')) {
      // Redirect to credits page instead of showing error
      navigate('/credits');
      return;
    }
    
    setError(errorMessage);
    setCurrentStep(StoryCreationStep.INPUT);
  }, [navigate]);

  switch (currentStep) {
    case StoryCreationStep.INPUT:
      return <StoryInputScreen onSubmit={handleStorySubmit} />;
    
    case StoryCreationStep.GENERATING:
      return (
        <StoryGenerationScreen 
          storyData={storyData!}
          userId={user!.id}
          onComplete={handleGenerationComplete}
          onError={handleGenerationError}
        />
      );
    
    case StoryCreationStep.COMPLETE:
      return (
        <div className="min-h-screen bg-cream flex items-center justify-center">
          <div className="text-center max-w-md mx-auto">
            <div className="mb-6">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h1 className="text-4xl font-bold text-text-primary mb-4">Story Complete! ✨</h1>
              <p className="text-text-secondary mb-4">Your magical story has been created and saved to your library.</p>
              <p className="text-text-muted text-sm">Redirecting you to your story library...</p>
            </div>
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          </div>
        </div>
      );
    
    default:
      return (
        <>
          {error && (
            <div className="min-h-screen bg-cream flex items-center justify-center">
              <div className="text-center max-w-md mx-auto">
                <div className="mb-6">
                  <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h1 className="text-2xl font-bold text-text-primary mb-4">Error Creating Story</h1>
                  <p className="text-text-secondary mb-4">{error}</p>
                  <div className="flex gap-4 justify-center">
                    <button 
                      onClick={() => setError(null)}
                      className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-primary-dark transition-colors"
                    >
                      Try Again
                    </button>
                    {(error?.includes('credit') || error?.includes('No story credits')) && (
                      <button 
                        onClick={() => navigate('/credits')}
                        className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
                      >
                        Get Credits
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
          {!error && <StoryInputScreen onSubmit={handleStorySubmit} />}
        </>
      );
  }
};

export default StoryCreator;