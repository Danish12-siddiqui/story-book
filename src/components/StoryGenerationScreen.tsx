import React, { useState, useEffect, useRef } from 'react';
import Header from './common/Header';
import { apiClient, StoryInputData } from '../services/apiClient';

interface StoryGenerationScreenProps {
  storyData: StoryInputData;
  userId: string;
  onComplete?: () => void;
  onError?: (error: string) => void;
}

const StoryGenerationScreen: React.FC<StoryGenerationScreenProps> = ({ 
  storyData, 
  userId, 
  onComplete, 
  onError 
}) => {
  const [progress, setProgress] = useState(0);
  const [currentStatus, setCurrentStatus] = useState('Starting story generation...');
  const [isGenerating, setIsGenerating] = useState(true);
  const [estimatedTime, setEstimatedTime] = useState(5); // Much faster now!
  const generationStartedRef = useRef(false);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    // Prevent multiple simultaneous generations
    if (generationStartedRef.current) {
      console.log('Story generation already in progress, skipping...');
      return;
    }
    
    const generateStory = async () => {
      try {
        generationStartedRef.current = true;
        console.log('Starting story generation for user:', userId);
        
        setIsGenerating(true);
        setProgress(0);
        setCurrentStatus('Starting story generation...');
        
        startTimeRef.current = Date.now();

        await apiClient.generateStory(
          userId,
          storyData,
          (progressValue: number, status: string) => {
            setProgress(progressValue);
            setCurrentStatus(status);

            // Update estimated time based on progress - much faster now!
            if (progressValue > 0) {
              const elapsed = (Date.now() - startTimeRef.current) / 1000;
              const estimated = (elapsed / progressValue) * (100 - progressValue);
              setEstimatedTime(Math.max(1, Math.floor(estimated))); // Min 1 second
            }
          }
        );
        
        // Story generation completed successfully
        setProgress(100);
        setCurrentStatus('✨ Your magical story is ready! ✨');
        setIsGenerating(false);
        
        console.log('Story generation completed successfully');
        
        if (onComplete) {
          setTimeout(onComplete, 1500);
        }
        
      } catch (error) {
        console.error('Story generation failed:', error);
        setIsGenerating(false);
        generationStartedRef.current = false; // Reset on error so user can retry
        
        if (onError) {
          onError(error instanceof Error ? error.message : 'Failed to generate story');
        }
      }
    };
    
    generateStory();
  }, []); // Remove all dependencies to prevent multiple calls

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col group/design-root overflow-x-hidden">
      <div className="layout-container flex h-full grow flex-col">
        {/* Header */}
        <Header showUserButton={true} />

        {/* Main Content */}
        <main className="px-10 flex flex-1 flex-col justify-center items-center py-12 text-center">
          <div className="flex flex-col items-center justify-center space-y-8 max-w-2xl mx-auto">
            
            {/* Animated Book Icon */}
            <div className="relative">
              <img 
                alt="A magical book glowing with light" 
                className="w-48 h-48" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuC350YhP0uU-x9uY4S2sDq-Q1512gVlYdO6n28pI34Jg2gTf5G2v0C3Z4H2y1G2S2r1p1Z1G2p0w0D3R4p1B1P2S1T1B1T0"
              />
              {/* Glowing Animation */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div 
                  className="w-24 h-24 bg-primary rounded-full animate-ping opacity-30"
                  style={{
                    animation: 'glow-pulse 2s ease-in-out infinite'
                  }}
                ></div>
              </div>
            </div>

            {/* Title */}
            <h1 className="text-4xl font-bold tracking-tight text-text-primary sm:text-5xl">
              {isGenerating ? 'Generating your magical story...' : 'Story Complete!'}
            </h1>

            {/* Subtitle */}
            <p className="text-lg text-text-secondary">
              {isGenerating 
                ? 'Our AI is crafting your adventure. The magic is happening now!' 
                : 'Your personalized storybook is ready to read!'
              }
            </p>

            {/* Progress Bar */}
            <div className="w-full max-w-md bg-border-light rounded-full h-4 overflow-hidden">
              <div 
                className="bg-primary h-full rounded-full progress-bar-value transition-all duration-500 ease-out"
                style={{ width: `${Math.min(progress, 100)}%` }}
              ></div>
            </div>

            {/* Status Text */}
            <p className="text-sm text-text-muted animate-pulse">
              {currentStatus}
            </p>
            
            {/* Progress Percentage and Time Estimate */}
            <div className="text-xs text-text-muted font-mono space-y-1">
              <p>{Math.round(progress)}% complete</p>
              {isGenerating && progress > 0 && progress < 100 && (
                <p>Estimated time remaining: ~{estimatedTime}s</p>
              )}
            </div>

            {/* Completion Message */}
            {progress >= 100 && !isGenerating && (
              <div className="mt-4 animate-fade-in">
                <p className="text-primary font-semibold">
                  {currentStatus}
                </p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default StoryGenerationScreen;