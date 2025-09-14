import React, { useState } from 'react';
import Button from './common/Button';
import Card from './common/Card';

interface StoryInputScreenProps {
  onSubmit: (story: string) => void;
}

const StoryInputScreen: React.FC<StoryInputScreenProps> = ({ onSubmit }) => {
  const [story, setStory] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (story.trim().length > 50) {
      onSubmit(story);
    } else {
        alert("Please enter a story with at least 50 characters.");
    }
  };

  return (
    <Card className="text-center">
      <h2 className="text-4xl font-bold text-teal-600 mb-2">Tell us your story</h2>
      <p className="text-gray-600 mb-6">Write or paste your story below. The more detail, the better the illustrations!</p>
      <form onSubmit={handleSubmit}>
        <textarea
          className="w-full h-64 p-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-teal-400 focus:border-teal-400 transition duration-200 resize-none"
          placeholder="Once upon a time, in a land filled with candy castles and chocolate rivers..."
          value={story}
          onChange={(e) => setStory(e.target.value)}
        />
        <Button type="submit" className="mt-6" disabled={story.trim().length < 50}>
          Next: Create Character
        </Button>
      </form>
    </Card>
  );
};

export default StoryInputScreen;
