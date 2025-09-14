import React, { useState, useRef, ChangeEvent } from 'react';
import Button from './common/Button';
import Card from './common/Card';
import { CharacterImage } from '../types';

interface CharacterSetupScreenProps {
  onSubmit: (photos: CharacterImage[]) => void;
}

interface ImageSlot {
  id: number;
  file: File | null;
  previewUrl: string | null;
  description: string;
}

const PhotoIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
);


const CharacterSetupScreen: React.FC<CharacterSetupScreenProps> = ({ onSubmit }) => {
  const [imageSlots, setImageSlots] = useState<ImageSlot[]>([{ id: Date.now(), file: null, previewUrl: null, description: '' }]);
  const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>, id: number) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageSlots(prev =>
          prev.map(slot =>
            slot.id === id ? { ...slot, file, previewUrl: reader.result as string } : slot
          )
        );
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDescriptionChange = (e: ChangeEvent<HTMLInputElement>, id: number) => {
    const { value } = e.target;
    setImageSlots(prev => prev.map(slot => (slot.id === id ? { ...slot, description: value } : slot)));
  };

  const handleAddSlot = () => {
    if (imageSlots.length < 3) {
      setImageSlots(prev => [...prev, { id: Date.now(), file: null, previewUrl: null, description: '' }]);
    }
  };

  const handleRemoveSlot = (id: number) => {
    setImageSlots(prev => prev.filter(slot => slot.id !== id));
    const index = imageSlots.findIndex(s => s.id === id);
    if (fileInputRefs.current[index]) {
      fileInputRefs.current[index]!.value = '';
    }
  };

  const handleUploadClick = (index: number) => {
    fileInputRefs.current[index]?.click();
  };

  const handleSubmit = () => {
    const validImages: CharacterImage[] = imageSlots
      .filter(slot => slot.file)
      .map(slot => ({ photo: slot.file!, description: slot.description }));
    
    if (validImages.length > 0) {
      onSubmit(validImages);
    }
  };

  const hasValidUploads = imageSlots.some(slot => slot.file);

  return (
    <Card className="text-center flex flex-col items-center w-full">
      <h2 className="text-4xl font-bold text-teal-600 mb-2">Create Your Character</h2>
      <p className="text-gray-600 mb-6">Upload up to 3 photos of a parent or loved one to be the hero of the story!</p>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full mb-6">
        {imageSlots.map((slot, index) => (
          <div key={slot.id} className="flex flex-col items-center gap-2 p-3 bg-gray-50 rounded-2xl border">
            <div
              className="relative w-full aspect-square bg-gray-100 rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:border-teal-400 hover:bg-gray-50 transition"
              onClick={() => handleUploadClick(index)}
            >
              {slot.previewUrl ? (
                <img src={slot.previewUrl} alt="Character preview" className="w-full h-full object-cover rounded-xl" />
              ) : (
                <div className="text-center text-gray-500 flex flex-col items-center">
                    <PhotoIcon className="w-12 h-12 mb-2"/>
                    <span>Click to upload</span>
                </div>
              )}
               {imageSlots.length > 1 && (
                <button
                  onClick={(e) => { e.stopPropagation(); handleRemoveSlot(slot.id); }}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-7 h-7 flex items-center justify-center shadow-md hover:bg-red-600 transition"
                  aria-label="Remove photo"
                >
                  &times;
                </button>
              )}
            </div>
            <input
              type="file"
              ref={el => { fileInputRefs.current[index] = el; }}
              className="hidden"
              accept="image/png, image/jpeg"
              onChange={(e) => handleFileChange(e, slot.id)}
            />
            <input
              type="text"
              value={slot.description}
              onChange={(e) => handleDescriptionChange(e, slot.id)}
              placeholder="Add a simple description..."
              className="w-full p-2 border border-gray-300 rounded-lg text-sm"
              aria-label={`Description for photo ${index + 1}`}
            />
          </div>
        ))}
        {imageSlots.length < 3 && (
            <button onClick={handleAddSlot} className="w-full aspect-square bg-gray-100 rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-500 hover:border-teal-400 hover:text-teal-500 transition">
               <span className="text-4xl">+</span>
            </button>
        )}
      </div>

      <Button onClick={handleSubmit} disabled={!hasValidUploads} variant="secondary">
        Generate My Storybook!
      </Button>
    </Card>
  );
};

export default CharacterSetupScreen;
