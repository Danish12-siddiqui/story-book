import React from 'react';
import { useParams } from 'react-router-dom';

const StoryReader: React.FC = () => {
  const { storyId } = useParams<{ storyId: string }>();

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-text-primary mb-4">Story Reader</h1>
        <p className="text-text-secondary">Reading story: {storyId}</p>
        <p className="text-text-muted mt-4">Story reader component will be built here</p>
      </div>
    </div>
  );
};

export default StoryReader;