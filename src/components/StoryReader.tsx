import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

interface StoryPage {
  id: number;
  text: string;
  image: string;
  audioUrl?: string;
}

interface Story {
  id: string;
  title: string;
  pages: StoryPage[];
  totalPages: number;
}

const StoryReader: React.FC = () => {
  const { storyId } = useParams<{ storyId: string }>();
  const navigate = useNavigate();
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const [currentPage, setCurrentPage] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Mock story data - this would come from your API/state management
  const story: Story = {
    id: storyId || '1',
    title: 'StoryTime Adventures',
    totalPages: 12,
    pages: [
      {
        id: 1,
        text: "Once upon a time, in a land far away, lived a brave little knight named Leo. He was known throughout the kingdom for his courage and kindness.",
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBkAmSX8P8ZI0FCr4ZBPCxi8Kt-C6Dz46odCYPvpzIVVClsoHbjL0o-ogy_WVgjstELRFZOCH7PEkzu22z2grtepIlYeptu0jV5ra-3_EQdrSbPYQgfHpzmFiPNHsf8442cHNl_92mN8OipxoufRkOiGBejUBFgfgofc0QovQZLnB08epFfx_1nbBHxMvxqmQu_p6g6QrRWDtw5iMt7CAZgUVaTRkt88r-Tq2_GG2iQecmRZ2bX5hebsuQIhDTAktKFB4_ZnAiyNr4",
        audioUrl: "/audio/page1.mp3"
      },
      // Additional pages would be added here
    ]
  };

  const currentStoryPage = story.pages[currentPage];

  useEffect(() => {
    if (audioRef.current) {
      const audio = audioRef.current;
      
      const updateTime = () => setCurrentTime(audio.currentTime);
      const updateDuration = () => setDuration(audio.duration);
      
      audio.addEventListener('timeupdate', updateTime);
      audio.addEventListener('loadedmetadata', updateDuration);
      audio.addEventListener('ended', () => setIsPlaying(false));
      
      return () => {
        audio.removeEventListener('timeupdate', updateTime);
        audio.removeEventListener('loadedmetadata', updateDuration);
        audio.removeEventListener('ended', () => setIsPlaying(false));
      };
    }
  }, [currentStoryPage?.audioUrl]);

  const handlePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = (parseFloat(e.target.value) / 100) * duration;
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
    setCurrentTime(newTime);
  };

  const handlePreviousPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
      setIsPlaying(false);
    }
  };

  const handleNextPage = () => {
    if (currentPage < story.totalPages - 1) {
      setCurrentPage(currentPage + 1);
      setIsPlaying(false);
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;
  const storyProgressPercentage = ((currentPage + 1) / story.totalPages) * 100;

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col text-[#181411]">
      <style>{`
        :root {
          --primary-color: #ee7c2b;
          --background-color: #FFF9F5;
          --text-primary: #181411;
          --text-secondary: #897261;
          --surface-color: #FDF5EF;
        }
        
        .highlight {
          background-color: #FEE7D3;
        }
        
        .story-container {
          max-height: calc(100vh - 200px);
        }
        
        .audio-progress {
          -webkit-appearance: none;
          appearance: none;
          width: 100%;
          height: 6px;
          background: #e5e7eb;
          outline: none;
          border-radius: 9999px;
          cursor: pointer;
        }
        
        .audio-progress::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 16px;
          height: 16px;
          background: var(--primary-color);
          border-radius: 50%;
          cursor: pointer;
          border: 2px solid white;
          box-shadow: 0 0 5px rgba(0,0,0,0.2);
          margin-top: -5px;
        }
        
        .audio-progress::-moz-range-thumb {
          width: 16px;
          height: 16px;
          background: var(--primary-color);
          border-radius: 50%;
          cursor: pointer;
          border: 2px solid white;
          box-shadow: 0 0 5px rgba(0,0,0,0.2);
        }
        
        .audio-progress::-moz-range-track {
          background: #e5e7eb;
          height: 6px;
          border-radius: 9999px;
        }
        
        .audio-progress::-moz-range-progress {
          background: var(--primary-color);
          height: 6px;
          border-radius: 9999px;
        }
      `}</style>

      {/* Header */}
      <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-b-[#f4f2f0] px-4 sm:px-6 lg:px-10 py-3 shadow-sm bg-white/80 backdrop-blur-sm sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/library')}
            className="flex items-center gap-3 hover:opacity-80 transition-opacity"
          >
            <svg className="h-8 w-8 text-[var(--primary-color)]" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15v-5l-4 4-1.41-1.41L9.17 11H4v-2h5.17L5.59 5.41 7 4l4 4V3h2v5l4-4 1.41 1.41L14.83 9H20v2h-5.17l3.58 3.59L17 16l-4-4v5h-2z"></path>
            </svg>
            <h1 className="text-2xl font-bold leading-tight tracking-[-0.015em]">{story.title}</h1>
          </button>
        </div>
        <div className="flex items-center gap-2 sm:gap-4">
          <button className="flex items-center justify-center rounded-full size-10 hover:bg-gray-100 transition-colors">
            <span className="material-symbols-outlined text-2xl">settings</span>
          </button>
          <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 cursor-pointer bg-gray-300"></div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-0">
          
          {/* Image Section */}
          <div className="relative flex items-center justify-center bg-gray-100">
            <div 
              className="w-full h-full bg-center bg-no-repeat bg-cover" 
              style={{ backgroundImage: `url("${currentStoryPage?.image}")` }}
            ></div>
            
            {/* Audio Controls */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-3rem)] max-w-lg">
              <div className="bg-white/80 backdrop-blur-md rounded-2xl p-4 shadow-lg flex flex-col items-center gap-3">
                
                {/* Progress Bar */}
                <div className="w-full flex items-center gap-3 px-1">
                  <span className="text-sm font-medium text-[var(--text-secondary)]">
                    {formatTime(currentTime)}
                  </span>
                  <div className="flex-grow">
                    <input 
                      className="audio-progress" 
                      type="range" 
                      min="0" 
                      max="100" 
                      value={progressPercentage}
                      onChange={handleProgressChange}
                      style={{
                        backgroundImage: `linear-gradient(to right, var(--primary-color) ${progressPercentage}%, #e5e7eb ${progressPercentage}%)`
                      }}
                    />
                  </div>
                  <span className="text-sm font-medium text-[var(--text-secondary)]">
                    {formatTime(duration)}
                  </span>
                </div>
                
                {/* Playback Controls */}
                <div className="flex items-center justify-center gap-4">
                  <button 
                    className="flex shrink-0 items-center justify-center rounded-full size-12 text-[var(--text-primary)] hover:bg-gray-200 transition-colors"
                    onClick={handlePreviousPage}
                    disabled={currentPage === 0}
                  >
                    <span className="material-symbols-outlined text-3xl">skip_previous</span>
                  </button>
                  
                  <button 
                    className="flex shrink-0 items-center justify-center rounded-full size-16 bg-[var(--primary-color)] text-white shadow-lg hover:bg-orange-600 transition-all scale-100 hover:scale-105"
                    onClick={handlePlayPause}
                  >
                    <span className="material-symbols-outlined text-4xl">
                      {isPlaying ? 'pause' : 'play_arrow'}
                    </span>
                  </button>
                  
                  <button 
                    className="flex shrink-0 items-center justify-center rounded-full size-12 text-[var(--text-primary)] hover:bg-gray-200 transition-colors"
                    onClick={handleNextPage}
                    disabled={currentPage === story.totalPages - 1}
                  >
                    <span className="material-symbols-outlined text-3xl">skip_next</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Text Section */}
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:p-12 bg-[var(--surface-color)] story-container overflow-y-auto">
            <div>
              <p className="text-2xl md:text-3xl font-normal leading-relaxed text-[var(--text-primary)] mb-8">
                {currentStoryPage?.text.split(' ').map((word, index) => {
                  // Highlight character names (this is a simple example)
                  if (word.toLowerCase().includes('leo')) {
                    return (
                      <span key={index} className="font-semibold highlight rounded-md px-2 py-1">
                        {word}
                      </span>
                    );
                  }
                  return <span key={index}>{word} </span>;
                })}
              </p>
            </div>
            
            {/* Page Navigation */}
            <div className="mt-auto pt-8">
              <div className="flex justify-between items-center">
                <button 
                  className="flex items-center gap-2 min-w-[120px] max-w-[480px] cursor-pointer justify-center overflow-hidden rounded-full h-14 px-6 bg-white text-[var(--text-primary)] text-lg font-bold leading-normal tracking-[0.015em] shadow-md hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={handlePreviousPage}
                  disabled={currentPage === 0}
                >
                  <span className="material-symbols-outlined">arrow_back</span>
                  <span className="truncate">Previous</span>
                </button>
                
                <span className="text-lg font-medium text-[var(--text-secondary)]">
                  Page {currentPage + 1} / {story.totalPages}
                </span>
                
                <button 
                  className="flex items-center gap-2 min-w-[120px] max-w-[480px] cursor-pointer justify-center overflow-hidden rounded-full h-14 px-6 bg-white text-[var(--text-primary)] text-lg font-bold leading-normal tracking-[0.015em] shadow-md hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={handleNextPage}
                  disabled={currentPage === story.totalPages - 1}
                >
                  <span className="truncate">Next</span>
                  <span className="material-symbols-outlined">arrow_forward</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Story Progress Bar */}
      <div className="w-full h-2.5 bg-gray-200">
        <div 
          className="h-full bg-[var(--primary-color)] transition-all duration-300" 
          style={{ width: `${storyProgressPercentage}%` }}
        ></div>
      </div>

      {/* Hidden Audio Element */}
      {currentStoryPage?.audioUrl && (
        <audio
          ref={audioRef}
          src={currentStoryPage.audioUrl}
          onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
        />
      )}
    </div>
  );
};

export default StoryReader;