import React from 'react';
import Button from './common/Button';

interface WelcomeScreenProps {
  onStart: () => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart }) => {
  return (
    <div className="text-center flex flex-col items-center justify-center min-h-[80vh]">
        <h1 className="text-6xl md:text-8xl font-bold text-teal-600 mb-4 drop-shadow-lg">Storybook AI</h1>
        <p className="text-xl md:text-2xl text-gray-600 max-w-2xl mx-auto mb-10">
          Turn your family stories and photos into beautifully illustrated, personalized storybooks with the magic of AI.
        </p>
        <Button onClick={onStart}>
          Start Creating
        </Button>
    </div>
  );
};

export default WelcomeScreen;
