import React from 'react';
import Loader from './common/Loader';

interface GenerationScreenProps {
  progress: string;
}

const GenerationScreen: React.FC<GenerationScreenProps> = ({ progress }) => {
  return (
    <div className="text-center flex flex-col items-center justify-center min-h-[80vh] gap-8">
      <Loader />
      <h2 className="text-4xl font-bold text-teal-600">Building Your Magical Story...</h2>
      <p className="text-xl text-gray-600 transition-opacity duration-500 h-8">{progress}</p>
    </div>
  );
};

export default GenerationScreen;
