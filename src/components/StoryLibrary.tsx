import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient, Story } from '../services/apiClient';

interface StoryWithStatus extends Story {
  coverImage?: string;
  downloadStatus: 'idle' | 'downloading' | 'completed';
}

const StoryLibrary: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('Date Created');
  const [filterBy, setFilterBy] = useState('All');
  const [stories, setStories] = useState<StoryWithStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Mock stories for demo - remove when API is working
  const mockStories: StoryWithStatus[] = [
    {
      id: '1',
      title: 'The Magical Treehouse Adventure',
      description: 'A young girl discovers a treehouse that transports her to different worlds.',
      coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBncLasCvtNaQFX-o32doixHYTdYp8HKsILthNUbx3pkyY_eu5KCYu9KkPCGDCORHR4bB0682zODdy-MSEFM4qvc3jw1W5i323NOy5u7HPKdu49KxfHNSqObMzHhHXvIQx3sgxFfm6Qq7R0JW-boCn5-_tV7iqDsn-WdXNs5UPi_T-1iPvNYygVtQCviNSD5B_Lhh2puFNVOWGIt-uHjsUwktflxjVRaCkYT7RJbRHJTMAPxUDc1nxMbw81oE9_1P5gsyGc_6h2cz8',
      downloadStatus: 'idle'
    },
    {
      id: '2',
      title: 'The Mystery of the Missing Toy',
      description: 'A boy and his dog solve the mystery of a missing toy.',
      coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC6aVFpUgoJeb1VY7HbwMd4UVQ0RRgasXlB6BvZTAx5l-xDFUpoQ6aXUGRw--3uWRIgYR7locD6Nl0MET50rXmrHSKB5dnX3zeuZm3M1dO15epa02T5PQ617wBHDbyviZ0_Cgd-kOW19ybQ7DmKlBrbFNqe0Vy4dK8FUj-UjBRTpQvh-RT2F8Gb_G0eHtOotX1TVtrPT0Y6nlihXr68Fkjxh3s3YWX4x4AWo9Jmdz_6iK2WMIBeS_V6hTXry-y4u6vFkDT7SFdGfhM',
      downloadStatus: 'downloading'
    },
    {
      id: '3',
      title: 'The Day the Animals Talked',
      description: 'Animals gain the ability to speak for a day, leading to hilarious situations.',
      coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAtRFtQyZSrXwi0QGGQ3qYnNtNceS1XmPwLvLRbCBFeyyJMDoWeobE21KMP0yqMAVvKK8pmJ_nmESWybDddjnmAOSQ-TNkxe82L5o1ZBe__MxTgDiKqHvHe9Ekyrqo5_tX5NaTZPBdL-ZH2DwSbwr9yKBDXtduoi4ttx56J7xa6M7K9h4ScGFdtufC8gf5GD_WLvF3KrXK55ar-9UXh1wDHMBX7U_FsGJbDI09-JD02EZNk-_FeQM_qayxXly2JdabiAWYD3zmDsqs',
      downloadStatus: 'completed'
    },
    {
      id: '4',
      title: 'The Journey to the Crystal Cave',
      description: 'Two friends embark on a quest to find a legendary crystal cave.',
      coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAe0Aq-MgBlAhOeFYo5YwMnO5BqIopVqbJbUr7M3zmsEz0JOKBk9uBZEYmf3cL4xW0qBA-4ZaJwKkqzJouMZutoc7LxjwDpbncA0LA3hxhH-izoz4oeQZBRVpfJYz-_zItWjY8n7ozV7_rduWgLFcI84x3ii72tG-ojrd_RuJOZlJPB7Pv5TCYFjBKkDGCaCXh1wsVfcb6bUvVXIZ9FED1dtB6HwTF4jgv_9qn_nSFJK_oq37kq7hUsouk1Av5yKHMfyifw6wbzRsU',
      downloadStatus: 'idle'
    },
    {
      id: '5',
      title: 'The Secret of the Whispering Woods',
      description: 'A group of kids uncovers the secrets of a mysterious forest.',
      coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCeXBBP_d2AgkHTeNNJUDR4WKlqmmSM6-HBsopYPzphydoBJHUWwiI49bvPSWSWyN7NpUGke8Xfu0rYv_b6QvfGuHdsuDKwzU27U2tXUvKeCrHtnnvrBG57hNnuCv354JlfpTPavHKHghOC3bQO2JrFK7jazkDby2P1d-BA8-shXh8FaZrqNh9y2D72D1bgFYKNfXs5SFjcVyfvr39eo_uSPmJ3tRkhTbU-AnDACZmt62_Eczm4l2f3ujdAgtFMQcdA--dfCBd1roU',
      downloadStatus: 'completed'
    },
    {
      id: '6',
      title: 'The Little Star That Lost Its Shine',
      description: 'A small star goes on an adventure to find its lost shine.',
      coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC9fqmH35cwzTeBOHdFZH_cVhmTfe-V4nP-AqhHdOh5bWMDlz3tK7mxgHJxLsKNyAwL00zLCfULt10Ywty8GR_YYJIWYMH53qTzLqztsxnNzkK9_i_YdwajBxKW_FgTkPV49C8Xh0Eu2KXkgfiBio0uRN2X7Mgnc5HOojNn2l6bKCKQi5g536EH8fBBPvZyVzdsv2hXgnz08HSGSM00WpGi6jptHnH_uFpju8bT4tKT9K_KTDJVuHgsdRG7eyAUo33DIcT7lNfiXS4',
      downloadStatus: 'idle'
    }
  ];

  // Load stories from API (currently using mock data)
  useEffect(() => {
    const loadStories = async () => {
      try {
        setLoading(true);
        // For now, use mock stories
        setStories(mockStories);
      } catch (err) {
        setError('Failed to load stories');
        console.error('Error loading stories:', err);
      } finally {
        setLoading(false);
      }
    };

    loadStories();
  }, []);

  const handleDownload = (storyId: string) => {
    setStories(stories.map(story => {
      if (story.id === storyId) {
        if (story.downloadStatus === 'idle') {
          // Start download
          const updatedStory = { ...story, downloadStatus: 'downloading' as const };
          
          // Simulate download completion after 3 seconds
          setTimeout(() => {
            setStories(prev => prev.map(s => 
              s.id === storyId 
                ? { ...s, downloadStatus: 'completed' as const }
                : s
            ));
          }, 3000);
          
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
      <header className="sticky top-0 z-10 flex items-center justify-between whitespace-nowrap border-b border-b-[#EAE5E1] bg-[#f9f6f4]/80 px-10 py-4 backdrop-blur-sm">
        <a className="flex items-center gap-3 text-2xl font-bold" href="#">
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
          <h1 className="hidden md:block">StoryTime AI</h1>
        </a>
        <div className="flex items-center gap-4">
          <button className="hidden md:flex items-center justify-center rounded-full bg-white p-2.5 text-text-muted transition-colors hover:bg-white/80">
            <span className="material-symbols-outlined">search</span>
          </button>
          <button className="hidden md:flex items-center justify-center rounded-full bg-white p-2.5 text-text-muted transition-colors hover:bg-white/80">
            <span className="material-symbols-outlined">settings</span>
          </button>
          <div className="h-10 w-10 overflow-hidden rounded-full bg-cover bg-center">
            <img 
              alt="User avatar" 
              className="h-full w-full object-cover" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDbmrGg-Td67l7gLllE9sEaxHpC49FkMbhtG9eskgFL6GWSi-m6rSDQ8bVMlcuRBDlB-JnS1oPBsVeZoi3iqHgOyLY1SQgE2UqDPo1e_326d1w5qj3EMC58H6J2m7G7ekjs31cPTrv206deMru3xwmudgxz-D54ZdLvcH9aqkZZ_2WkyCArdYOMpLbg0GNTv7CIV8njh2FZfLsUPC-1rJY9KE6Foj6GuTbIMA1gS2dFaPGzyGla1DoNFmuE4VdHdMoxD5fY8WTyyog"
            />
          </div>
        </div>
      </header>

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
                  className="relative block overflow-hidden w-full text-left"
                  onClick={() => story.downloadStatus === 'completed' && navigate(`/story/${story.id}`)}
                  disabled={story.downloadStatus !== 'completed'}
                >
                  <img 
                    alt="Storybook cover" 
                    className="aspect-[3/4] w-full object-cover transition-transform duration-300 group-hover:scale-105" 
                    src={story.coverImage}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                  {story.downloadStatus !== 'completed' && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <span className="text-white text-sm bg-black/70 px-3 py-1 rounded-full">
                        {story.downloadStatus === 'downloading' ? 'Downloading...' : 'Download to Read'}
                      </span>
                    </div>
                  )}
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
          {filteredStories.length === 0 && (
            <div className="text-center py-12">
              <p className="text-text-muted text-lg">No stories found matching your search.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default StoryLibrary;