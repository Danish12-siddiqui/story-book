import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';
import { apiClient, Story } from '../services/apiClient';
import Header from './common/Header';

const StoryReader: React.FC = () => {
  const navigate = useNavigate();
  const { storyId } = useParams<{ storyId: string }>();
  const { user } = useUser();
  
  const [story, setStory] = useState<Story | null>(null);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Audio controls state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(85); // Mock duration for demo
  const [progress, setProgress] = useState(0);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Load story data
  useEffect(() => {
    const loadStory = async () => {
      if (!storyId || !user?.id) return;
      
      try {
        setLoading(true);
        const storyData = await apiClient.getStory(storyId, user.id);
        
        if (!storyData) {
          setError('Story not found');
          return;
        }
        
        // Sort pages by page number
        const sortedPages = storyData.pages.sort((a, b) => a.pageNumber - b.pageNumber);
        setStory({
          ...storyData,
          pages: sortedPages
        });
      } catch (err) {
        console.error('Error loading story:', err);
        setError('Failed to load story');
      } finally {
        setLoading(false);
      }
    };

    loadStory();
  }, [storyId, user?.id]);

  // Audio management (mock for now)
  useEffect(() => {
    // Mock audio progress for demonstration
    let interval: NodeJS.Timeout;
    
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime(prev => {
          const newTime = prev + 1;
          setProgress((newTime / duration) * 100);
          
          if (newTime >= duration) {
            setIsPlaying(false);
            return 0;
          }
          
          return newTime;
        });
      }, 1000);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, duration]);

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    const time = (value / 100) * duration;
    setCurrentTime(time);
    setProgress(value);
  };

  const goToNextPage = () => {
    if (story && currentPageIndex < story.pages.length - 1) {
      setCurrentPageIndex(currentPageIndex + 1);
    }
  };

  const goToPreviousPage = () => {
    if (currentPageIndex > 0) {
      setCurrentPageIndex(currentPageIndex - 1);
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const extractCharacterNames = (text: string) => {
    // Simple character name extraction - look for capitalized words that might be names
    const words = text.split(' ');
    const names: string[] = [];
    
    words.forEach(word => {
      const cleanWord = word.replace(/[^\w]/g, '');
      if (cleanWord.length > 2 && 
          cleanWord[0] === cleanWord[0].toUpperCase() && 
          cleanWord.slice(1) === cleanWord.slice(1).toLowerCase() &&
          !['The', 'And', 'But', 'Or', 'Yet', 'So', 'For', 'Nor', 'Once', 'Upon', 'Time'].includes(cleanWord)) {
        if (!names.includes(cleanWord)) {
          names.push(cleanWord);
        }
      }
    });
    
    return names.slice(0, 3); // Return up to 3 character names
  };

  const highlightCharacters = (text: string) => {
    if (!story) return text;
    
    const characterNames = extractCharacterNames(text);
    let highlightedText = text;
    
    characterNames.forEach(name => {
      const regex = new RegExp(`\\b${name}\\b`, 'g');
      highlightedText = highlightedText.replace(
        regex, 
        `<span class="font-semibold bg-orange-100 rounded-md px-2 py-1">${name}</span>`
      );
    });
    
    return highlightedText;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF9F5] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-text-secondary">Loading your story...</p>
        </div>
      </div>
    );
  }

  if (error || !story) {
    return (
      <div className="min-h-screen bg-[#FFF9F5] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-text-primary mb-4">Story Not Found</h1>
          <p className="text-text-secondary mb-4">{error || 'The story you\'re looking for doesn\'t exist.'}</p>
          <button 
            onClick={() => navigate('/library')}
            className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-primary-dark transition-colors"
          >
            Back to Library
          </button>
        </div>
      </div>
    );
  }

  const currentPage = story.pages[currentPageIndex];
  if (!currentPage) {
    return (
      <div className="min-h-screen bg-[#FFF9F5] flex items-center justify-center">
        <div className="text-center">
          <p className="text-text-secondary">No pages found in this story.</p>
        </div>
      </div>
    );
  }

  const totalPages = story.pages.length;
  const overallProgress = ((currentPageIndex + 1) / totalPages) * 100;

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col text-[#181411]">
      {/* Header */}
      <Header showUserButton={true} />
      
      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-0">
          
          {/* Image Panel */}
          <div className="relative flex items-center justify-center bg-gray-100 min-h-[50vh] lg:min-h-full">
            <div 
              className="w-full h-full bg-center bg-no-repeat bg-cover"
              style={{
                backgroundImage: `url("${currentPage.imageUrl || 'https://via.placeholder.com/800x600/e5e7eb/9ca3af?text=Story+Image'}")`
              }}
            />
            
            {/* Audio Controls Overlay */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-3rem)] max-w-lg">
              <div className="bg-white/80 backdrop-blur-md rounded-2xl p-4 shadow-lg flex flex-col items-center gap-3">
                
                {/* Progress Bar */}
                <div className="w-full flex items-center gap-3 px-1">
                  <span className="text-sm font-medium text-[#897261]">
                    {formatTime(currentTime)}
                  </span>
                  <div className="flex-grow">
                    <input 
                      className="audio-progress"
                      style={{
                        background: `linear-gradient(to right, #ee7c2b ${progress}%, #e5e7eb ${progress}%)`
                      }}
                      type="range" 
                      min="0"
                      max="100"
                      value={progress}
                      onChange={handleProgressChange}
                    />
                  </div>
                  <span className="text-sm font-medium text-[#897261]">
                    {formatTime(duration)}
                  </span>
                </div>
                
                {/* Control Buttons */}
                <div className="flex items-center justify-center gap-4">
                  <button 
                    className="flex shrink-0 items-center justify-center rounded-full size-12 text-[#181411] hover:bg-gray-200 transition-colors disabled:opacity-50"
                    onClick={goToPreviousPage}
                    disabled={currentPageIndex === 0}
                  >
                    <span className="material-symbols-outlined text-3xl">skip_previous</span>
                  </button>
                  
                  <button 
                    className="flex shrink-0 items-center justify-center rounded-full size-16 bg-[#ee7c2b] text-white shadow-lg hover:bg-orange-600 transition-all scale-100 hover:scale-105"
                    onClick={togglePlayPause}
                  >
                    <span className="material-symbols-outlined text-4xl">
                      {isPlaying ? 'pause' : 'play_arrow'}
                    </span>
                  </button>
                  
                  <button 
                    className="flex shrink-0 items-center justify-center rounded-full size-12 text-[#181411] hover:bg-gray-200 transition-colors disabled:opacity-50"
                    onClick={goToNextPage}
                    disabled={currentPageIndex === totalPages - 1}
                  >
                    <span className="material-symbols-outlined text-3xl">skip_next</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          {/* Text Panel */}
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:p-12 bg-[#FDF5EF] overflow-y-auto min-h-[50vh] lg:min-h-full">
            
            {/* Story Text */}
            <div>
              <div 
                className="text-2xl md:text-3xl font-normal leading-relaxed text-[#181411] mb-8"
                dangerouslySetInnerHTML={{
                  __html: highlightCharacters(currentPage.text)
                }}
              />
            </div>
            
            {/* Navigation */}
            <div className="mt-auto pt-8">
              <div className="flex justify-between items-center">
                <button 
                  className="flex items-center gap-2 min-w-[120px] max-w-[480px] cursor-pointer justify-center overflow-hidden rounded-full h-14 px-6 bg-white text-[#181411] text-lg font-bold leading-normal tracking-[0.015em] shadow-md hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={goToPreviousPage}
                  disabled={currentPageIndex === 0}
                >
                  <span className="material-symbols-outlined">arrow_back</span>
                  <span className="truncate">Previous</span>
                </button>
                
                <span className="text-lg font-medium text-[#897261]">
                  Page {currentPageIndex + 1} / {totalPages}
                </span>
                
                <button 
                  className="flex items-center gap-2 min-w-[120px] max-w-[480px] cursor-pointer justify-center overflow-hidden rounded-full h-14 px-6 bg-white text-[#181411] text-lg font-bold leading-normal tracking-[0.015em] shadow-md hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={goToNextPage}
                  disabled={currentPageIndex === totalPages - 1}
                >
                  <span className="truncate">Next</span>
                  <span className="material-symbols-outlined">arrow_forward</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      {/* Overall Progress Bar */}
      <div className="w-full h-2.5 bg-gray-200">
        <div 
          className="h-full bg-[#ee7c2b] transition-all duration-300 ease-out"
          style={{ width: `${overallProgress}%` }}
        />
      </div>
    </div>
  );
};

export default StoryReader;