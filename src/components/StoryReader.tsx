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
  const [duration, setDuration] = useState(0);
  const [progress, setProgress] = useState(0);
  const [currentWordIndex, setCurrentWordIndex] = useState(-1);
  const [isDownloading, setIsDownloading] = useState(false);
  
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);
  const wordsRef = useRef<string[]>([]);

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
        
        // Debug: Log story data to understand image URLs
        console.log('Loaded story data:', {
          title: storyData.title,
          totalPages: sortedPages.length,
          firstPageImage: sortedPages[0]?.imageUrl,
          allImageUrls: sortedPages.map(p => p.imageUrl)
        });
        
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

  // Text-to-speech setup
  useEffect(() => {
    if (story && story.pages && story.pages[currentPageIndex]) {
      const currentPage = story.pages[currentPageIndex];
      // Stop any existing speech
      window.speechSynthesis.cancel();
      
      // Prepare words for highlighting
      const words = currentPage.text.split(/\s+/).filter(word => word.length > 0);
      wordsRef.current = words;
      
      // Estimate duration based on text length (roughly 150 words per minute)
      const estimatedDuration = Math.max(10, (words.length / 150) * 60);
      setDuration(estimatedDuration);
      
      setCurrentTime(0);
      setProgress(0);
      setCurrentWordIndex(-1);
    }
  }, [story, currentPageIndex]);
  
  // Speech progress tracking
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isPlaying && duration > 0) {
      interval = setInterval(() => {
        setCurrentTime(prev => {
          const newTime = prev + 0.5;
          const newProgress = (newTime / duration) * 100;
          setProgress(newProgress);
          
          // Calculate which word should be highlighted based on progress
          const wordIndex = Math.floor((newProgress / 100) * wordsRef.current.length);
          if (wordIndex !== currentWordIndex && wordIndex < wordsRef.current.length) {
            setCurrentWordIndex(wordIndex);
          }
          
          if (newTime >= duration) {
            setIsPlaying(false);
            setCurrentWordIndex(-1);
            return 0;
          }
          
          return newTime;
        });
      }, 500);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, duration, currentWordIndex]);

  const togglePlayPause = () => {
    if (!currentPage) return;
    
    if (isPlaying) {
      // Stop speech
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    } else {
      // Start speech
      const utterance = new SpeechSynthesisUtterance(currentPage.text);
      speechRef.current = utterance;
      
      // Configure speech settings
      utterance.rate = 0.8; // Slightly slower for children
      utterance.pitch = 1.1; // Slightly higher pitch
      utterance.volume = 1;
      
      // Handle speech events
      utterance.onstart = () => {
        setIsPlaying(true);
      };
      
      utterance.onend = () => {
        setIsPlaying(false);
        setCurrentWordIndex(-1);
        setCurrentTime(0);
        setProgress(0);
      };
      
      utterance.onerror = (event) => {
        console.error('Speech synthesis error:', event);
        setIsPlaying(false);
      };
      
      // Start speech
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    const time = (value / 100) * duration;
    setCurrentTime(time);
    setProgress(value);
    
    // Update word highlighting based on manual progress change
    const wordIndex = Math.floor((value / 100) * wordsRef.current.length);
    setCurrentWordIndex(wordIndex);
    
    // If speech is playing, we'd need to restart it from the new position
    // For now, we'll just update the visual progress
  };

  const goToNextPage = () => {
    // Stop any playing audio first
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    
    if (story && currentPageIndex < story.pages.length - 1) {
      setCurrentPageIndex(currentPageIndex + 1);
    }
  };

  const goToPreviousPage = () => {
    // Stop any playing audio first
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    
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

  const highlightTextWithSpeech = (text: string) => {
    if (!story) return <span>{text}</span>;
    
    const words = text.split(/\s+/);
    const characterNames = extractCharacterNames(text);
    
    return words.map((word, index) => {
      const cleanWord = word.replace(/[^\w]/g, '');
      const isCharacter = characterNames.includes(cleanWord);
      const isCurrentWord = index === currentWordIndex;
      
      let className = '';
      if (isCurrentWord && isPlaying) {
        className = 'bg-yellow-200 font-bold rounded px-1 animate-pulse';
      } else if (isCharacter) {
        className = 'font-semibold bg-orange-100 rounded-md px-2 py-1';
      }
      
      return (
        <span key={index} className={className}>
          {word}
          {index < words.length - 1 ? ' ' : ''}
        </span>
      );
    });
  };

  const handleDownloadPDF = async () => {
    try {
      setIsDownloading(true);
      
      // Extract cookies from the current session
      const cookies = document.cookie.split(';').map(cookie => {
        const [name, value] = cookie.trim().split('=');
        return { name, value, domain: window.location.hostname };
      }).filter(cookie => cookie.name && cookie.value);
      
      const response = await fetch(`http://localhost:3001/api/stories/${storyId}/generate-pdf`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userId: user?.id,
          cookies: cookies
        })
      });
      
      if (!response.ok) {
        throw new Error(`PDF generation failed: ${response.statusText}`);
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${story?.title || 'story'}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
    } catch (error) {
      console.error('Download failed:', error);
      console.error('Failed to generate PDF. Please try again.');
    } finally {
      setIsDownloading(false);
    }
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
  
  // Helper function to get proper image URL
  const getImageUrl = (imageUrl: string | undefined) => {
    if (!imageUrl) return null;
    
    // If it's a data URL, return as is
    if (imageUrl.startsWith('data:')) {
      return imageUrl;
    }
    
    // If it's a relative path, prepend the backend URL
    if (imageUrl.startsWith('/')) {
      return `http://localhost:3001${imageUrl}`;
    }
    
    // If it's already a full URL, return as is
    return imageUrl;
  };

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col text-[#181411]">
      {/* Header */}
      <Header 
        showUserButton={true} 
        additionalActions={
          <button 
            onClick={handleDownloadPDF}
            disabled={isDownloading}
            className="hidden md:flex items-center justify-center rounded-full bg-white p-2.5 text-text-muted transition-colors hover:bg-white/80 disabled:opacity-50"
            title={isDownloading ? 'Generating PDF...' : 'Download PDF'}
          >
            <span className="material-symbols-outlined">
              {isDownloading ? 'hourglass_empty' : 'download'}
            </span>
          </button>
        }
      />
      
      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-0">
          
          {/* Image Panel */}
          <div className="relative flex items-center justify-center bg-gray-100 min-h-[50vh] lg:min-h-full">
            {getImageUrl(currentPage.imageUrl) ? (
              <div className="w-full h-full relative">
                {/* Debug info overlay */}
                <div className="absolute top-2 left-2 bg-black/70 text-white text-xs p-2 rounded z-10 max-w-xs">
                  <div>Original: {currentPage.imageUrl || 'null'}</div>
                  <div>Processed: {getImageUrl(currentPage.imageUrl)}</div>
                </div>
                
                <img 
                  src={getImageUrl(currentPage.imageUrl)!}
                  alt={`Story illustration for page ${currentPageIndex + 1}`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    console.error('Image failed to load:', {
                      originalUrl: currentPage.imageUrl,
                      processedUrl: getImageUrl(currentPage.imageUrl),
                      error: e
                    });
                    e.currentTarget.src = 'https://via.placeholder.com/800x600/e5e7eb/9ca3af?text=Image+Load+Failed';
                  }}
                  onLoad={() => {
                    console.log('Image loaded successfully:', {
                      originalUrl: currentPage.imageUrl,
                      processedUrl: getImageUrl(currentPage.imageUrl)
                    });
                  }}
                />
              </div>
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center">
                <div className="text-center text-orange-600">
                  <svg className="w-24 h-24 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p className="text-lg font-medium">Story Illustration</p>
                  <p className="text-sm">Page {currentPageIndex + 1}</p>
                </div>
              </div>
            )}
            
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
              <div className="text-2xl md:text-3xl font-normal leading-relaxed text-[#181411] mb-8">
                {highlightTextWithSpeech(currentPage.text)}
              </div>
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