import React, { useState, useEffect } from 'react';

interface StoryGenerationScreenProps {
  onComplete?: () => void;
}

const StoryGenerationScreen: React.FC<StoryGenerationScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [currentStatus, setCurrentStatus] = useState('Illustrating characters...');

  const statusMessages = [
    'Illustrating characters...',
    'creating a world...',
    'writing the plot...',
    'Adding magical touches...',
    'Bringing your story to life...'
  ];

  useEffect(() => {
    // Simulate progress and status updates
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          if (onComplete) {
            setTimeout(onComplete, 1000); // Wait a bit before calling onComplete
          }
          return 100;
        }
        return prev + Math.random() * 10;
      });
    }, 500);

    const statusInterval = setInterval(() => {
      setCurrentStatus(prev => {
        const currentIndex = statusMessages.indexOf(prev);
        const nextIndex = (currentIndex + 1) % statusMessages.length;
        return statusMessages[nextIndex];
      });
    }, 2000);

    return () => {
      clearInterval(progressInterval);
      clearInterval(statusInterval);
    };
  }, [onComplete]);

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col group/design-root overflow-x-hidden">
      <div className="layout-container flex h-full grow flex-col">
        {/* Header */}
        <header className="flex items-center justify-between whitespace-nowrap px-10 py-5">
          <div className="flex items-center gap-4 text-text-primary">
            <img 
              alt="StoryTime logo" 
              className="h-8 w-8" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDrPCOen7Gi8QDOe9orpSgIK--WabWu3MweN15Wok6iWLGOGPrr-gOs_kNW-qjOJ66YqlGSuGEagCrBIXrl6AU43oMh4OiCzcrNYub_9VaXuNolfgk0ugQirUW7tFRcwBVT1S5Rt3ZwajV1Rp-OA6fO_8g5JdG9jIrNaeAdscSC9pkH0ZO-BUJb_AdXtuBlix9xyfVTgqbG602jFQwjP1HVxY54D6vxRNyibgLdt5-JVWhR05JSZBaCTmX0OFF30k5mOmAGNBiSVfU"
            />
            <h2 className="text-text-primary text-xl font-bold leading-tight tracking-[-0.015em]">StoryTime</h2>
          </div>
          <div className="flex flex-1 justify-end gap-6">
            <div className="flex items-center gap-8">
              <a className="text-base font-medium leading-normal hover:text-primary transition-colors" href="#">Home</a>
              <a className="text-base font-medium leading-normal hover:text-primary transition-colors" href="#">My Stories</a>
              <a className="text-base font-medium leading-normal hover:text-primary transition-colors" href="#">About</a>
            </div>
            <button className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-full h-10 px-6 bg-transparent border border-border-light text-text-primary text-sm font-bold leading-normal tracking-[0.015em] hover:bg-gray-50 transition-colors">
              <span className="truncate">Log In</span>
            </button>
          </div>
        </header>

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
              Generating your magical story...
            </h1>

            {/* Subtitle */}
            <p className="text-lg text-text-secondary">
              Our AI is crafting your adventure. The magic is happening now!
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

            {/* Completion Message */}
            {progress >= 100 && (
              <div className="mt-4 animate-fade-in">
                <p className="text-primary font-semibold">
                  ✨ Your magical story is ready! ✨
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