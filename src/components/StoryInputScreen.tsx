import React, { useState, useEffect } from 'react';
import { useUser } from '@clerk/clerk-react';
import { apiClient } from '../services/apiClient';
import Header from './common/Header';

interface PhotoUpload {
  id: string;
  name: string;
  file: File | null;
  preview: string;
}

interface AudioUpload {
  id: string;
  name: string;
  file: File | null;
}

interface StoryInputScreenProps {
  onSubmit?: (data: any) => void;
}

const StoryInputScreen: React.FC<StoryInputScreenProps> = ({ onSubmit }) => {
  const { user } = useUser();
  const [storyPlot, setStoryPlot] = useState('');
  const [photoUploads, setPhotoUploads] = useState<PhotoUpload[]>([]);
  const [audioUploads, setAudioUploads] = useState<AudioUpload[]>([]);
  const [showPhotoLibrary, setShowPhotoLibrary] = useState(false);
  const [libraryImages, setLibraryImages] = useState<string[]>([]);

  // Load library images from existing stories
  useEffect(() => {
    const loadLibraryImages = async () => {
      if (user?.id) {
        try {
          const stories = await apiClient.getUserStories(user.id);
          const allImages: string[] = [];
          stories.forEach(story => {
            story.pages.forEach(page => {
              if (page.imageUrl) {
                allImages.push(page.imageUrl);
              }
            });
          });
          setLibraryImages([...new Set(allImages)]); // Remove duplicates
        } catch (error) {
          console.error('Failed to load library images:', error);
        }
      }
    };

    loadLibraryImages();
  }, [user?.id]);

  const handleLibraryImageSelect = (imageUrl: string) => {
    const newPhoto: PhotoUpload = {
      id: Date.now().toString(),
      name: '',
      file: null,
      preview: imageUrl,
    };
    setPhotoUploads([...photoUploads, newPhoto]);
    setShowPhotoLibrary(false);
  };

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const newPhoto: PhotoUpload = {
          id: Date.now().toString(),
          name: '',
          file,
          preview: e.target?.result as string,
        };
        setPhotoUploads([...photoUploads, newPhoto]);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAudioUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const newAudio: AudioUpload = {
        id: Date.now().toString(),
        name: '',
        file,
      };
      setAudioUploads([...audioUploads, newAudio]);
    }
  };

  const removePhoto = (id: string) => {
    setPhotoUploads(photoUploads.filter(photo => photo.id !== id));
  };

  const removeAudio = (id: string) => {
    setAudioUploads(audioUploads.filter(audio => audio.id !== id));
  };

  const updatePhotoName = (id: string, name: string) => {
    setPhotoUploads(photoUploads.map(photo => 
      photo.id === id ? { ...photo, name } : photo
    ));
  };

  const updateAudioName = (id: string, name: string) => {
    setAudioUploads(audioUploads.map(audio => 
      audio.id === id ? { ...audio, name } : audio
    ));
  };

  const handleSubmit = () => {
    console.log('🔥 handleSubmit called!');
    console.log('📝 storyPlot:', storyPlot);
    console.log('🔗 onSubmit function:', onSubmit);
    console.log('🔗 onSubmit function type:', typeof onSubmit);

    const formData = {
      storyPlot,
      photoUploads,
      audioUploads,
    };

    if (onSubmit && typeof onSubmit === 'function') {
      console.log('✅ Calling onSubmit with data:', formData);
      try {
        onSubmit(formData);
        console.log('✅ onSubmit called successfully!');
      } catch (error) {
        console.error('❌ Error calling onSubmit:', error);
        alert('Error: ' + error);
      }
    } else {
      console.error('❌ No onSubmit function provided!');
      console.log('📊 formData:', formData);
      alert('❌ No onSubmit function - Story generation cannot start!');
    }
  };

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col group/design-root overflow-x-hidden">
      <div className="layout-container flex h-full grow flex-col">
        {/* Header */}
        <Header showUserButton={true} />

        {/* Main Content */}
        <main className="px-10 flex flex-1 justify-center py-12">
          <div className="layout-content-container flex flex-col w-full max-w-2xl">
            {/* Hero Section */}
            <div className="text-center mb-10">
              <h1 className="text-5xl font-bold tracking-tight text-text-primary mb-4">Let's Create a Magical Story!</h1>
              <p className="text-lg text-text-secondary max-w-xl mx-auto">Fill in the details below, and our AI will weave a unique storybook just for your child.</p>
            </div>

            {/* Form */}
            <div
              className="space-y-8 bg-white p-10 rounded-2xl shadow-[0px_8px_24px_rgba(238,124,43,0.05),_0px_2px_8px_rgba(0,0,0,0.03)]"
            >
              
              {/* Story Plot Section */}
              <div className="space-y-4">
                <label className="block text-lg font-bold leading-tight tracking-[-0.015em]" htmlFor="story-plot">
                  The Adventure Begins...
                </label>
                <p className="text-sm text-text-muted">Describe the plot of your story. What happens? Who are the main characters?</p>
                <div className="relative">
                  <textarea
                    className="form-textarea w-full resize-y rounded-xl border-border-light bg-white focus:border-primary focus:ring-primary focus:ring-opacity-50 min-h-40 placeholder:text-text-muted p-4 text-base transition-colors pr-24"
                    id="story-plot"
                    placeholder="For example: A brave little bear named Barnaby goes on a quest to find the legendary honey tree at the top of Sparkle Mountain..."
                    value={storyPlot}
                    onChange={(e) => setStoryPlot(e.target.value)}
                  />
                  {/* ChatGPT-style Send Button */}
                  <button
                    type="button"
                    className="absolute bottom-3 right-3 flex items-center justify-center w-8 h-8 bg-blue-500 hover:bg-blue-600 text-white rounded-full transition-colors shadow-lg disabled:bg-gray-400 disabled:cursor-not-allowed"
                    disabled={!storyPlot || storyPlot.trim() === ''}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      console.log('🚀 SEND BUTTON CLICKED!');
                      console.log('Story plot:', storyPlot);

                      if (!storyPlot || storyPlot.trim() === '') {
                        alert('❌ Please write a story plot first!');
                        return;
                      }

                      console.log('✅ Calling handleSubmit...');
                      handleSubmit();
                    }}
                    title="Generate Story"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                    </svg>
                  </button>
                </div>
              </div>

              {/* Characters Section */}
              <div className="space-y-6">
                <h3 className="text-lg font-bold leading-tight tracking-[-0.015em]">Bring Your Characters to Life</h3>
                <p className="text-sm text-text-muted mb-4">Upload photos of your child or family to be the stars of the story!</p>
                
                <div className="space-y-4">
                  {/* Existing Photo Uploads */}
                  {photoUploads.map((photo) => (
                    <div key={photo.id} className="bg-cream border border-border-light rounded-xl p-4 flex items-center gap-4">
                      <img 
                        alt="Uploaded photo preview" 
                        className="w-20 h-20 rounded-lg object-cover" 
                        src={photo.preview}
                      />
                      <div className="flex-1">
                        <label className="text-sm font-medium text-text-secondary sr-only" htmlFor={`photo-name-${photo.id}`}>
                          Photo Name
                        </label>
                        <input 
                          className="form-input w-full rounded-lg border-border-light bg-white focus:border-primary focus:ring-primary focus:ring-opacity-50 placeholder:text-text-muted p-3 text-base transition-colors" 
                          id={`photo-name-${photo.id}`} 
                          placeholder="Photo Name" 
                          type="text"
                          value={photo.name}
                          onChange={(e) => updatePhotoName(photo.id, e.target.value)}
                        />
                      </div>
                      <button 
                        className="text-text-muted hover:text-primary transition-colors"
                        onClick={() => removePhoto(photo.id)}
                      >
                        <span className="material-symbols-outlined">delete</span>
                      </button>
                    </div>
                  ))}

                  {/* Upload Buttons */}
                  <div className="flex gap-4">
                    <label className="w-full flex items-center justify-center gap-3 rounded-xl h-14 bg-transparent border-2 border-dashed border-border-light text-text-secondary hover:border-primary hover:text-primary transition-all duration-300 group cursor-pointer">
                      <span className="material-symbols-outlined text-3xl text-primary group-hover:scale-110 transition-transform">add_photo_alternate</span>
                      <span className="text-base font-bold tracking-wide">Upload New Photo</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handlePhotoUpload}
                      />
                    </label>
                    <button
                      type="button"
                      className="w-full flex items-center justify-center gap-3 rounded-xl h-14 bg-transparent border-2 border-dashed border-border-light text-text-secondary hover:border-primary hover:text-primary transition-all duration-300 group"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        console.log('Choose from Library clicked');
                        setShowPhotoLibrary(true);
                      }}
                    >
                      <span className="material-symbols-outlined text-3xl text-primary group-hover:scale-110 transition-transform">photo_library</span>
                      <span className="text-base font-bold tracking-wide">Choose from Library</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Audio Section */}
              <div className="space-y-6">
                <h3 className="text-lg font-bold leading-tight tracking-[-0.015em]">Add a Familiar Voice</h3>
                <p className="text-sm text-text-muted mb-4">Record your voice reading the story. You can also record different voices for each character.</p>
                
                <div className="space-y-4">
                  {/* Existing Audio Uploads */}
                  {audioUploads.map((audio) => (
                    <div key={audio.id} className="bg-cream border border-border-light rounded-xl p-4 flex items-center gap-4">
                      <div className="flex items-center justify-center w-16 h-16 bg-primary rounded-lg text-white">
                        <span className="material-symbols-outlined text-4xl">graphic_eq</span>
                      </div>
                      <div className="flex-1">
                        <label className="text-sm font-medium text-text-secondary sr-only" htmlFor={`sound-name-${audio.id}`}>
                          Sound Name
                        </label>
                        <input 
                          className="form-input w-full rounded-lg border-border-light bg-white focus:border-primary focus:ring-primary focus:ring-opacity-50 placeholder:text-text-muted p-3 text-base transition-colors" 
                          id={`sound-name-${audio.id}`} 
                          placeholder="Sound Name" 
                          type="text"
                          value={audio.name}
                          onChange={(e) => updateAudioName(audio.id, e.target.value)}
                        />
                      </div>
                      <button 
                        className="text-text-muted hover:text-primary transition-colors"
                        onClick={() => removeAudio(audio.id)}
                      >
                        <span className="material-symbols-outlined">delete</span>
                      </button>
                    </div>
                  ))}

                  {/* Upload Buttons */}
                  <div className="flex gap-4">
                    <label className="w-full flex items-center justify-center gap-3 rounded-xl h-14 bg-transparent border-2 border-dashed border-border-light text-text-secondary hover:border-primary hover:text-primary transition-all duration-300 group cursor-pointer">
                      <span className="material-symbols-outlined text-3xl text-primary group-hover:scale-110 transition-transform">mic</span>
                      <span className="text-base font-bold tracking-wide">Record New Sound</span>
                      <input 
                        type="file" 
                        accept="audio/*" 
                        className="hidden" 
                        onChange={handleAudioUpload}
                      />
                    </label>
                    <button
                      type="button"
                      className="w-full flex items-center justify-center gap-3 rounded-xl h-14 bg-transparent border-2 border-dashed border-border-light text-text-secondary hover:border-primary hover:text-primary transition-all duration-300 group"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        console.log('Choose Audio from Library clicked');
                        alert('Choose from Audio Library feature coming soon!');
                      }}
                    >
                      <span className="material-symbols-outlined text-3xl text-primary group-hover:scale-110 transition-transform">library_music</span>
                      <span className="text-base font-bold tracking-wide">Choose from Library</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex pt-6 justify-center">
                <button
                  type="button"
                  className="flex min-w-[200px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-full h-14 px-8 bg-primary text-white text-lg font-bold leading-normal tracking-[0.015em] hover:bg-primary-dark transition-colors shadow-[0px_4px_16px_rgba(238,124,43,0.2)]"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('🚀 GENERATE BUTTON CLICKED!');
                    console.log('Story plot:', storyPlot);

                    if (!storyPlot || storyPlot.trim() === '') {
                      alert('❌ Please write a story plot first!');
                      return;
                    }

                    alert('✅ Story generation will start now!');
                    console.log('✅ Calling handleSubmit...');
                    handleSubmit();
                  }}
                >
                  <span className="truncate">🚀 Generate My Storybook!</span>
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Photo Library Modal */}
      {showPhotoLibrary && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-4xl w-full mx-4 max-h-[80vh] overflow-hidden">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-text-primary">Choose from Library</h2>
              <button
                onClick={() => setShowPhotoLibrary(false)}
                className="text-text-muted hover:text-text-primary transition-colors"
              >
                <span className="material-symbols-outlined text-3xl">close</span>
              </button>
            </div>

            <div className="overflow-y-auto max-h-[60vh]">
              {libraryImages.length === 0 ? (
                <div className="text-center py-12">
                  <div className="mb-4">
                    <span className="material-symbols-outlined text-6xl text-gray-400">photo_library</span>
                  </div>
                  <p className="text-text-muted text-lg">No images found in your library</p>
                  <p className="text-text-muted text-sm mt-2">Create some stories first to build your photo library!</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {libraryImages.map((imageUrl, index) => (
                    <div key={index} className="relative group cursor-pointer">
                      <img
                        src={imageUrl}
                        alt={`Library image ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg border border-border-light group-hover:border-primary transition-colors"
                        onClick={() => handleLibraryImageSelect(imageUrl)}
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200 rounded-lg flex items-center justify-center">
                        <span className="material-symbols-outlined text-white text-4xl opacity-0 group-hover:opacity-100 transition-opacity">add_circle</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StoryInputScreen;