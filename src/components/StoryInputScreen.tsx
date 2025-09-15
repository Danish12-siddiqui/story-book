import React, { useState } from 'react';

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
  const [storyPlot, setStoryPlot] = useState('');
  const [photoUploads, setPhotoUploads] = useState<PhotoUpload[]>([]);
  const [audioUploads, setAudioUploads] = useState<AudioUpload[]>([]);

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
    const formData = {
      storyPlot,
      photoUploads,
      audioUploads,
    };
    
    if (onSubmit) {
      onSubmit(formData);
    } else {
      console.log('Generating storybook...', formData);
    }
  };

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col group/design-root overflow-x-hidden">
      <div className="layout-container flex h-full grow flex-col">
        {/* Header */}
        <header className="flex items-center justify-between whitespace-nowrap px-10 py-5">
          <div className="flex items-center gap-4 text-text-primary">
            <img 
              alt="StoryTime logo" 
              className="h-8 w-8" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDrPCOen7Gi8QDOe9orpSgIK--WabWu3MweN15Wok6iWLGOGPrr-gOs_kNW-qjOJ66YqlGSuGEagCrBIXrl6AU43oMh4OiCzcrNYub_9VaXuNolfgk0ugQirUW7tFRcwBVT1S5Rt3ZwajV1Rp-OA6fO_8g5JdG9jIrNaeAdscSC9pkH0ZO-BUJb_AdXtuBlix9xyfVTgqbG602jFQwjP1HVxY54D6vxRNyibgLdt5-JVWhR05JSZBaCTmX0OFF30k5mOmAGNBiSVfU"
            />
            <h2 className="text-text-primary text-xl font-bold leading-tight tracking-[-0.015em]">StoryTime</h2>
          </div>
          <div className="flex flex-1 justify-end gap-6">
            <div className="flex items-center gap-8">
              <a className="text-base font-medium leading-normal hover:text-primary transition-colors" href="#">Home</a>
              <a className="text-base font-medium leading-normal hover:text-primary transition-colors" href="#">My Stories</a>
              <a className="text-base font-medium leading-normal hover:text-primary transition-colors" href="#">About</a>
            </div>
            <button className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-full h-10 px-6 bg-transparent border border-border-light text-text-primary text-sm font-bold leading-normal tracking-[0.015em] hover:bg-gray-50 transition-colors">
              <span className="truncate">Log In</span>
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="px-10 flex flex-1 justify-center py-12">
          <div className="layout-content-container flex flex-col w-full max-w-2xl">
            {/* Hero Section */}
            <div className="text-center mb-10">
              <h1 className="text-5xl font-bold tracking-tight text-text-primary mb-4">Let's Create a Magical Story!</h1>
              <p className="text-lg text-text-secondary max-w-xl mx-auto">Fill in the details below, and our AI will weave a unique storybook just for your child.</p>
            </div>

            {/* Form */}
            <div className="space-y-8 bg-white p-10 rounded-2xl shadow-[0px_8px_24px_rgba(238,124,43,0.05),_0px_2px_8px_rgba(0,0,0,0.03)]">
              
              {/* Story Plot Section */}
              <div className="space-y-4">
                <label className="block text-lg font-bold leading-tight tracking-[-0.015em]" htmlFor="story-plot">
                  The Adventure Begins...
                </label>
                <p className="text-sm text-text-muted">Describe the plot of your story. What happens? Who are the main characters?</p>
                <textarea 
                  className="form-textarea w-full resize-y rounded-xl border-border-light bg-white focus:border-primary focus:ring-primary focus:ring-opacity-50 min-h-40 placeholder:text-text-muted p-4 text-base transition-colors" 
                  id="story-plot" 
                  placeholder="For example: A brave little bear named Barnaby goes on a quest to find the legendary honey tree at the top of Sparkle Mountain..."
                  value={storyPlot}
                  onChange={(e) => setStoryPlot(e.target.value)}
                />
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
                    <button className="w-full flex items-center justify-center gap-3 rounded-xl h-14 bg-transparent border-2 border-dashed border-border-light text-text-secondary hover:border-primary hover:text-primary transition-all duration-300 group">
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
                    <button className="w-full flex items-center justify-center gap-3 rounded-xl h-14 bg-transparent border-2 border-dashed border-border-light text-text-secondary hover:border-primary hover:text-primary transition-all duration-300 group">
                      <span className="material-symbols-outlined text-3xl text-primary group-hover:scale-110 transition-transform">library_music</span>
                      <span className="text-base font-bold tracking-wide">Choose from Library</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex pt-6 justify-center">
                <button 
                  className="flex min-w-[200px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-full h-14 px-8 bg-primary text-white text-lg font-bold leading-normal tracking-[0.015em] hover:bg-primary-dark transition-colors shadow-[0px_4px_16px_rgba(238,124,43,0.2)]"
                  onClick={handleSubmit}
                >
                  <span className="truncate">Generate My Storybook!</span>
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default StoryInputScreen;