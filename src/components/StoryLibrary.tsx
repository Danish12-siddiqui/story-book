import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';
import { apiClient, Story } from '../services/apiClient';
import { offlineStorage } from '../services/offlineService';
import Header from './common/Header';

interface StoryWithStatus extends Story {
  coverImage?: string;
  downloadStatus: 'idle' | 'downloading' | 'completed';
}

const StoryLibrary: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('Date Created');
  const [filterBy, setFilterBy] = useState('All');
  const [stories, setStories] = useState<StoryWithStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // No mock stories - start with empty state

  // Load stories from API
  useEffect(() => {
    const loadStories = async () => {
      try {
        setLoading(true);
        if (user?.id) {
          // Load stories from real API
          const userStories = await apiClient.getUserStories(user.id);
          setStories(userStories.map(story => ({
            ...story,
            description: story.pages?.[0]?.text?.substring(0, 100) + '...' || 'A magical story',
            coverImage: story.pages?.[0]?.imageUrl || 'https://via.placeholder.com/400x600/e5e7eb/9ca3af?text=No+Image',
            downloadStatus: 'completed' as const
          })));
        }
      } catch (err) {
        console.error('Error loading stories:', err);
        setError('Failed to load your stories');
        setStories([]);
      } finally {
        setLoading(false);
      }
    };

    loadStories();
  }, [user?.id]);

  // Redirect to create story if no stories exist and not loading
  useEffect(() => {
    if (!loading && stories.length === 0 && user?.id) {
      // Check if user explicitly wants to stay on library page
      const showLibrary = searchParams.get('show') === 'library';
      
      if (!showLibrary) {
        // Auto-redirect to story creation for first-time users
        navigate('/create');
      }
    }
  }, [loading, stories.length, user?.id, navigate, searchParams]);

  const handleDownload = async (storyId: string) => {
    if (!user?.id) return;

    // Check if already downloaded offline
    if (offlineStorage.isStoryOffline(storyId, user.id)) {
      console.log('📱 Story already available offline!');
      return;
    }

    setStories(stories.map(story => {
      if (story.id === storyId) {
        if (story.downloadStatus === 'idle') {
          // Start download
          const updatedStory = { ...story, downloadStatus: 'downloading' as const };

          // Real offline download
          (async () => {
            try {
              // Get full story data from API
              const fullStory = await apiClient.getStory(storyId, user.id);

              if (fullStory) {
                // Save to offline storage
                const success = await offlineStorage.saveStoryOffline(fullStory, user.id);

                if (success) {
                  // Update UI to completed
                  setStories(prev => prev.map(s =>
                    s.id === storyId
                      ? { ...s, downloadStatus: 'completed' as const }
                      : s
                  ));

                  // Show success notification
                  console.log('✅ Story downloaded for offline reading!');
                } else {
                  throw new Error('Failed to save offline');
                }
              }
            } catch (error) {
              console.error('Download failed:', error);
              console.error('❌ Download failed. Please try again.');

              // Reset download status
              setStories(prev => prev.map(s =>
                s.id === storyId
                  ? { ...s, downloadStatus: 'idle' as const }
                  : s
              ));
            }
          })();

          return updatedStory;
        }
      }
      return story;
    }));
  };

  const getDownloadButtonClass = (status: string) => {
    const baseClasses = "download-button flex h-10 w-10 items-center justify-center rounded-full bg-gray-200 text-text-muted transition-colors hover:bg-gray-300";
    
    switch (status) {
      case 'downloading':
        return `${baseClasses} downloading in-progress`;
      case 'completed':
        return `${baseClasses} downloading completed`;
      default:
        return baseClasses;
    }
  };

  const filteredStories = stories.filter(story => 
    story.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    story.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-[#f9f6f4]">
      {/* Header */}
      <Header showUserButton={true} />

      {/* Main Content */}
      <main className="flex-1 px-4 py-8 sm:px-6 md:px-10 lg:px-16 xl:px-24">
        <div className="mx-auto max-w-7xl">
          
          {/* Page Header */}
          <div className="mb-8 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <h2 className="text-4xl font-bold tracking-tight text-text-primary">My Storybooks</h2>
            <button 
              className="flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-base font-semibold text-white shadow-sm transition-transform hover:scale-105 active:scale-95"
              onClick={() => navigate('/create')}
            >
              <span className="material-symbols-outlined">add_circle</span>
              Create New Story
            </button>
          </div>

          {/* Search and Filters */}
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            {/* Search Input */}
            <div className="relative flex-1">
              <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">search</span>
              <input 
                className="w-full rounded-lg border-0 bg-white py-3 pl-12 pr-4 text-base placeholder:text-text-muted focus:ring-2 focus:ring-primary" 
                placeholder="Search by title or description..." 
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            {/* Filters */}
            <div className="flex items-center gap-4">
              {/* Sort Dropdown */}
              <div className="relative">
                <select 
                  className="w-full appearance-none rounded-lg border-0 bg-white py-3 pl-4 pr-10 text-base text-text-primary focus:ring-2 focus:ring-primary md:w-auto"
                  value={`Sort by: ${sortBy}`}
                  onChange={(e) => setSortBy(e.target.value.replace('Sort by: ', ''))}
                >
                  <option>Sort by: Date Created</option>
                  <option>Sort by: Title</option>
                  <option>Sort by: Last Updated</option>
                </select>
                <span className="material-symbols-outlined pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-muted">expand_more</span>
              </div>
              
              {/* Filter Dropdown */}
              <div className="relative">
                <select 
                  className="w-full appearance-none rounded-lg border-0 bg-white py-3 pl-4 pr-10 text-base text-text-primary focus:ring-2 focus:ring-primary md:w-auto"
                  value={`Filter by: ${filterBy}`}
                  onChange={(e) => setFilterBy(e.target.value.replace('Filter by: ', ''))}
                >
                  <option>Filter by: All</option>
                  <option>Filter by: Fantasy</option>
                  <option>Filter by: Adventure</option>
                  <option>Filter by: Mystery</option>
                </select>
                <span className="material-symbols-outlined pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-muted">expand_more</span>
              </div>
            </div>
          </div>

          {/* Story Grid */}
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredStories.map((story) => (
              <div key={story.id} className="group flex flex-col overflow-hidden rounded-lg bg-white shadow-md transition-shadow duration-300 hover:shadow-xl">
                {/* Story Cover */}
                <button
                  className="relative block overflow-hidden w-full text-left cursor-pointer"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('Story clicked:', story.id, story.title);
                    navigate(`/story/${story.id}`);
                  }}
                >
                  <img 
                    alt="Storybook cover" 
                    className="aspect-[3/4] w-full object-cover transition-transform duration-300 group-hover:scale-105" 
                    src={story.coverImage}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                  <div className="absolute bottom-0 left-0 p-4">
                    <h3 className="text-lg font-bold text-white">{story.title}</h3>
                  </div>
                </button>
                
                {/* Story Info and Download Button */}
                <div className="flex items-center justify-between p-4">
                  <p className="text-sm text-text-muted flex-1 pr-2">{story.description}</p>
                  <button 
                    className={getDownloadButtonClass(story.downloadStatus)}
                    onClick={() => handleDownload(story.id)}
                    disabled={story.downloadStatus === 'downloading'}
                  >
                    <span className="material-symbols-outlined download-icon">file_download</span>
                    
                    {/* Progress Spinner */}
                    <svg className="progress-indicator hidden h-6 w-6 animate-spin text-primary" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" fill="currentColor"></path>
                    </svg>
                    
                    <span className="material-symbols-outlined downloaded-icon hidden text-green-500">check_circle</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          {/* No Results */}
          {filteredStories.length === 0 && !loading && (
            <div className="text-center py-12">
              {stories.length === 0 ? (
                <div>
                  <div className="mb-6">
                    <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                    <h3 className="text-xl font-semibold text-text-primary mb-2">Your Story Library is Empty</h3>
                    <p className="text-text-muted mb-6">Start creating magical stories for your children!</p>
                  </div>
                  <button 
                    onClick={() => navigate('/create')}
                    className="bg-primary text-white px-8 py-3 rounded-lg font-medium text-lg hover:bg-primary-dark transition-colors shadow-sm"
                  >
                    Create Your First Story
                  </button>
                </div>
              ) : (
                <p className="text-text-muted text-lg">No stories found matching your search.</p>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default StoryLibrary;