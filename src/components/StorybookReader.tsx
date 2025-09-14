import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Storybook } from '../types';
import Button from './common/Button';

interface StorybookReaderProps {
  storybook: Storybook;
  onRestart: () => void;
}

const ArrowLeftIcon: React.FC<{className?: string}> = ({className}) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
  </svg>
);

const ArrowRightIcon: React.FC<{className?: string}> = ({className}) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
  </svg>
);

const SoundIcon: React.FC<{className?: string}> = ({className}) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
  </svg>
);

const FullScreenIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 1v4m0 0h-4m4 0l-5-5" />
    </svg>
);

const ExitFullScreenIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 4H4v4m12 0V4h-4M8 20H4v-4m12 0v4h-4" />
    </svg>
);

const DownloadIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);

const StorybookReader: React.FC<StorybookReaderProps> = ({ storybook, onRestart }) => {
  const [currentPage, setCurrentPage] = useState(0);
  const [isReading, setIsReading] = useState(false);
  const [highlightedWordIndex, setHighlightedWordIndex] = useState(-1);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const storybookContainerRef = useRef<HTMLDivElement>(null);

  const page = storybook.pages[currentPage];

  const { words, wordBoundaries } = useMemo(() => {
    if (!page?.text) return { words: [], wordBoundaries: [] };
    const words = page.text.split(/\s+/);
    const wordBoundaries: number[] = [];
    let charCount = 0;
    words.forEach(word => {
      wordBoundaries.push(charCount);
      charCount += word.length + 1;
    });
    return { words, wordBoundaries };
  }, [page?.text]);

  const cancelSpeech = useCallback(() => {
    if (speechSynthesis.speaking) {
      speechSynthesis.cancel();
    }
    setIsReading(false);
    setHighlightedWordIndex(-1);
  }, []);
  
  const speak = useCallback((text: string) => {
    if (speechSynthesis.speaking) {
      cancelSpeech();
      return;
    }
    
    const utterance = new SpeechSynthesisUtterance(text);
    
    utterance.onstart = () => {
      setIsReading(true);
      setHighlightedWordIndex(0);
    };
    
    utterance.onboundary = (event) => {
      const charIndex = event.charIndex;
      let wordIndex = -1;
      for (let i = wordBoundaries.length - 1; i >= 0; i--) {
        if (charIndex >= wordBoundaries[i]) {
          wordIndex = i;
          break;
        }
      }
      if (wordIndex !== -1) {
        setHighlightedWordIndex(wordIndex);
      }
    };
    
    utterance.onend = () => {
      setIsReading(false);
      setHighlightedWordIndex(-1);
    };
    
    utterance.onerror = () => {
      setIsReading(false);
      setHighlightedWordIndex(-1);
    };

    speechSynthesis.speak(utterance);
  }, [cancelSpeech, wordBoundaries]);
  
  useEffect(() => {
      return () => {
          cancelSpeech();
      }
  }, [cancelSpeech]);
  
  const handleFullScreenChange = useCallback(() => {
    setIsFullScreen(!!document.fullscreenElement);
  }, []);

  useEffect(() => {
    document.addEventListener('fullscreenchange', handleFullScreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullScreenChange);
  }, [handleFullScreenChange]);

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      storybookContainerRef.current?.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
      });
    } else {
      document.exitFullscreen();
    }
  };
  
  const handleDownload = () => {
      window.print();
  };


  const goToNextPage = () => {
    if (currentPage < storybook.pages.length - 1) {
      setCurrentPage(currentPage + 1);
      cancelSpeech();
    }
  };

  const goToPrevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
      cancelSpeech();
    }
  };
  
  if (!page) return <div>Story page not found!</div>;

  return (
    <>
      <div className="hidden print:block">
        <div className="text-center p-8">
            <h1 className="text-5xl font-bold font-display">{storybook.title}</h1>
            <p className="text-xl mt-2">A story brought to life by you and AI.</p>
        </div>
        {storybook.pages.map((p) => (
          <div key={`print-${p.pageNumber}`} className="w-full h-[100vh] p-12 flex flex-col items-center justify-center gap-8 page-break">
            {p.imageUrl && (
              <img src={p.imageUrl} alt={`Illustration for page ${p.pageNumber}`} className="max-w-[65%] max-h-[60%] object-contain rounded-lg shadow-2xl" />
            )}
            <p className="text-center text-2xl leading-relaxed max-w-prose">{p.text}</p>
            <div className="absolute bottom-6 text-lg font-bold">{p.pageNumber}</div>
          </div>
        ))}
      </div>

      <div ref={storybookContainerRef} className="w-full bg-cream-100 print:hidden transition-all duration-300 fullscreen:p-8 fullscreen:bg-cream-100">
        <h1 className="text-4xl md:text-5xl font-bold text-center text-teal-600 mb-4">{storybook.title}</h1>
        <div className="bg-white rounded-3xl shadow-2xl p-4 sm:p-6 flex flex-col md:flex-row gap-6 items-center relative">
            <div className="absolute top-4 right-4 flex gap-2 z-10">
                <button onClick={toggleFullScreen} className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition" aria-label="Toggle Fullscreen">
                    {isFullScreen ? <ExitFullScreenIcon className="w-6 h-6"/> : <FullScreenIcon className="w-6 h-6"/>}
                </button>
                <button onClick={handleDownload} className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition" aria-label="Download as PDF">
                    <DownloadIcon className="w-6 h-6"/>
                </button>
            </div>

            <div className="relative w-full md:w-1/2 aspect-[4/3]">
                {page.imageUrl ? (
                    <img src={page.imageUrl} alt={`Illustration for page ${page.pageNumber}`} className="rounded-2xl w-full h-full object-cover shadow-lg"/>
                ) : (
                    <div className="w-full h-full bg-gray-200 rounded-2xl flex items-center justify-center">
                        <p>Image loading...</p>
                    </div>
                )}
            </div>
            <div className="w-full md:w-1/2 flex flex-col justify-between self-stretch">
            <p className="text-gray-700 text-lg md:text-xl leading-relaxed mb-4 flex-grow">
                {words.map((word, index) => (
                <span key={index} className={`px-1 py-0.5 rounded transition-colors duration-200 ${
                    index === highlightedWordIndex ? 'bg-amber-200' : 'bg-transparent'
                    }`}>
                    {word}{' '}
                </span>
                ))}
            </p>
                <div className="flex items-center justify-between">
                    <Button onClick={goToPrevPage} disabled={currentPage === 0} className="!p-3 !rounded-full" aria-label="Previous Page">
                        <ArrowLeftIcon className="w-6 h-6" />
                    </Button>
                    <div className="flex items-center gap-4">
                    <button onClick={() => speak(page.text)} className={`p-3 rounded-full transition ${isReading ? 'bg-amber-400 text-white animate-pulse' : 'bg-gray-200 hover:bg-gray-300'}`} aria-label="Read Aloud">
                        <SoundIcon className="w-6 h-6"/>
                    </button>
                    <span className="text-gray-500 font-bold">{currentPage + 1} / {storybook.pages.length}</span>
                    </div>
                    <Button onClick={goToNextPage} disabled={currentPage === storybook.pages.length - 1} className="!p-3 !rounded-full" aria-label="Next Page">
                        <ArrowRightIcon className="w-6 h-6" />
                    </Button>
                </div>
            </div>
        </div>
        <div className="text-center mt-8">
            <Button onClick={onRestart} variant="secondary">Create Another Story</Button>
        </div>
    </div>
    </>
  );
};

export default StorybookReader;