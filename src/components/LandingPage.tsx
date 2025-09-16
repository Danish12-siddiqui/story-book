import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Book, Zap, User, Star } from 'lucide-react';
import Header from './common/Header';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Book className="w-8 h-8 text-blue-500" />,
      title: 'AI Story Generation',
      description: 'Transform your ideas into beautifully crafted stories using advanced AI technology.'
    },
    {
      icon: <Zap className="w-8 h-8 text-blue-500" />,
      title: 'Custom Illustrations',
      description: 'Generate unique illustrations based on your characters and story elements.'
    },
    {
      icon: <User className="w-8 h-8 text-blue-500" />,
      title: 'Character Integration',
      description: 'Upload photos to create personalized characters in your stories.'
    },
    {
      icon: <Star className="w-8 h-8 text-blue-500" />,
      title: 'Professional Quality',
      description: 'Create publication-ready storybooks with professional formatting.'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="flex items-center justify-between whitespace-nowrap px-10 py-5">
        <div className="flex items-center gap-4 text-text-primary">
          <svg className="h-8 w-8 text-primary" fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
            <g clipPath="url(#clip0_6_330)">
              <path clipRule="evenodd" d="M24 0.757355L47.2426 24L24 47.2426L0.757355 24L24 0.757355ZM21 35.7574V12.2426L9.24264 24L21 35.7574Z" fill="currentColor" fillRule="evenodd"></path>
            </g>
            <defs>
              <clipPath id="clip0_6_330">
                <rect fill="white" height="48" width="48"></rect>
              </clipPath>
            </defs>
          </svg>
          <h2 className="text-text-primary text-xl font-bold leading-tight tracking-[-0.015em]">StoryTime AI</h2>
        </div>
        <div className="flex flex-1 justify-end gap-6">
          <div className="flex items-center gap-8">
            <a className="text-base font-medium leading-normal hover:text-primary transition-colors" href="#features">Features</a>
            <a className="text-base font-medium leading-normal hover:text-primary transition-colors" href="#about">About</a>
          </div>
          <button 
            onClick={() => navigate('/auth/sign-in')}
            className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-full h-10 px-6 bg-transparent border border-border-light text-text-primary text-sm font-bold leading-normal tracking-[0.015em] hover:bg-gray-50 transition-colors"
          >
            <span className="truncate">Sign In</span>
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <div className="py-16 px-8 text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl font-bold tracking-tight text-gray-900 mb-4">
            Create Magical Stories with AI
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Turn your family stories and photos into beautifully illustrated, 
            personalized storybooks with the power of artificial intelligence.
          </p>
          <div className="flex justify-center space-x-4">
            <button 
              onClick={() => navigate('/auth/sign-up')}
              className="bg-primary hover:bg-primary-dark text-white px-8 py-3 rounded-lg text-lg font-medium"
            >
              Start Creating Free
            </button>
            <button 
              onClick={() => document.getElementById('features')?.scrollIntoView()}
              className="border border-gray-300 hover:border-gray-400 text-gray-700 px-8 py-3 rounded-lg text-lg font-medium"
            >
              Learn More
            </button>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div id="features" className="py-16 px-8 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Why Choose StoryTime AI?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center bg-white rounded-lg p-6 shadow-lg">
                <div className="flex justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-16 px-8 bg-primary text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Create Your Story?
          </h2>
          <p className="text-xl text-white mb-8">
            Join thousands of users creating amazing personalized storybooks with AI
          </p>
          <button 
            onClick={() => navigate('/auth/sign-up')}
            className="bg-white text-primary hover:bg-gray-50 px-8 py-3 rounded-lg text-lg font-medium"
          >
            Get Started Today
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 text-center">
        <p className="text-gray-300">
          © 2024 StoryTime AI. All rights reserved.
        </p>
      </footer>
    </div>
  );
};

export default LandingPage;