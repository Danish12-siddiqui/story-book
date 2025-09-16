import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';
import { apiClient, Story } from '../services/apiClient';

const StoryReaderPDF: React.FC = () => {
  const { storyId } = useParams<{ storyId: string }>();
  const [searchParams] = useSearchParams();
  const pageIndex = parseInt(searchParams.get('page') || '0');
  const { user } = useUser();
  
  const [story, setStory] = useState<Story | null>(null);
  const [loading, setLoading] = useState(true);

  // Load story data (same as StoryReader)
  useEffect(() => {
    const loadStory = async () => {
      if (!storyId || !user?.id) return;
      
      try {
        setLoading(true);
        const storyData = await apiClient.getStory(storyId, user.id);
        if (storyData) {
          const sortedPages = storyData.pages.sort((a, b) => a.pageNumber - b.pageNumber);
          setStory({ ...storyData, pages: sortedPages });
        }
      } catch (err) {
        console.error('Error loading story:', err);
      } finally {
        setLoading(false);
      }
    };

    loadStory();
  }, [storyId, user?.id]);

  if (loading || !story) {
    return (
      <div className="min-h-screen bg-[#FFF9F5] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-text-secondary">Loading your story...</p>
        </div>
      </div>
    );
  }

  const currentPage = story.pages[pageIndex];
  if (!currentPage) {
    return (
      <div className="min-h-screen bg-[#FFF9F5] flex items-center justify-center">
        <div className="text-center">
          <p className="text-text-secondary">Page not found</p>
        </div>
      </div>
    );
  }

  // Helper function to get proper image URL (same as StoryReader)
  const getImageUrl = (imageUrl: string | undefined) => {
    if (!imageUrl) return null;
    if (imageUrl.startsWith('data:')) return imageUrl;
    if (imageUrl.startsWith('/')) return `http://localhost:3001${imageUrl}`;
    return imageUrl;
  };

  // EXACT SAME LAYOUT as StoryReader but without navigation and header
  return (
    <div className="relative flex h-screen w-full flex-col text-[#181411]">
      {/* Main Content - EXACT same grid layout */}
      <main className="flex-1 flex flex-col">
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-0">
          
          {/* Image Panel - EXACT same styling */}
          <div className="relative flex items-center justify-center bg-gray-100 min-h-[50vh] lg:min-h-full">
            {getImageUrl(currentPage.imageUrl) ? (
              <div className="w-full h-full relative">
                <img 
                  src={getImageUrl(currentPage.imageUrl)!}
                  alt={`Story illustration for page ${pageIndex + 1}`}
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
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 002 2v12a2 2 0 002 2z" />
                  </svg>
                  <p className="text-lg font-medium">Story Illustration</p>
                  <p className="text-sm">Page {pageIndex + 1}</p>
                </div>
              </div>
            )}
          </div>
          
          {/* Text Panel - EXACT same styling */}
          <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-12 bg-[#FDF5EF] overflow-y-auto min-h-[50vh] lg:min-h-full">
            {/* Story Text - EXACT same typography */}
            <div className="text-2xl md:text-3xl font-normal leading-relaxed text-[#181411] mb-8">
              {currentPage.text}
            </div>
            
            {/* Page Number for PDF */}
            <div className="mt-auto text-center">
              <span className="text-lg font-medium text-[#897261]">
                Page {pageIndex + 1} of {story.pages.length}
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default StoryReaderPDF;