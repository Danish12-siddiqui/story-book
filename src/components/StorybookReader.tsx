import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { 
  Button, 
  Typography,
  message
} from 'antd';
import { 
  LeftOutlined, 
  RightOutlined, 
  SoundOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
  DownloadOutlined,
  HomeOutlined,
  PauseCircleOutlined,
  DeleteOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';
import { Storybook, CharacterImage } from '../types';
import { ApiStoryService, storybookToSaveData } from '../services/apiStoryService';
import { useUser } from '@clerk/clerk-react';

const { Title, Text } = Typography;

interface StorybookReaderProps {
  storybook: Storybook;
  originalText: string;
  characterImages: CharacterImage[];
  onRestart: () => void;
}

const StorybookReader: React.FC<StorybookReaderProps> = ({ 
  storybook, 
  originalText, 
  characterImages, 
  onRestart 
}) => {
  const { user } = useUser();
  const [currentPage, setCurrentPage] = useState(0);
  const [isReading, setIsReading] = useState(false);
  const [highlightedWordIndex, setHighlightedWordIndex] = useState(-1);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [storyId, setStoryId] = useState<string | null>(null);
  const storybookContainerRef = useRef<HTMLDivElement>(null);
  const hideControlsTimeout = useRef<NodeJS.Timeout | null>(null);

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

  // Auto-hide controls after 3 seconds of inactivity
  const resetHideTimer = useCallback(() => {
    setShowControls(true);
    if (hideControlsTimeout.current) {
      clearTimeout(hideControlsTimeout.current);
    }
    hideControlsTimeout.current = setTimeout(() => {
      setShowControls(false);
    }, 3000);
  }, []);

  const handleMouseMove = useCallback(() => {
    resetHideTimer();
  }, [resetHideTimer]);

  useEffect(() => {
    resetHideTimer();
    return () => {
      if (hideControlsTimeout.current) {
        clearTimeout(hideControlsTimeout.current);
      }
    };
  }, [resetHideTimer]);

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

    if (!window.speechSynthesis) {
      message.error('Speech synthesis not supported in this browser');
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.8;
    utterance.pitch = 1.0;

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
    };
  }, [cancelSpeech]);

  const handleFullScreenChange = useCallback(() => {
    setIsFullScreen(!!document.fullscreenElement);
  }, []);

  useEffect(() => {
    document.addEventListener('fullscreenchange', handleFullScreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullScreenChange);
  }, [handleFullScreenChange]);

  const toggleFullScreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await storybookContainerRef.current?.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (err) {
      message.error('Unable to toggle fullscreen mode');
    }
  };

  const handleDownload = () => {
    window.print();
  };

  // Auto-save story when component mounts
  useEffect(() => {
    const autoSaveStory = async () => {
      console.log('Auto-save check - User ID:', user?.id, 'Is already saved:', isSaved);
      
      if (!user?.id || isSaved) {
        console.log('Skipping auto-save - missing user or already saved');
        return;
      }

      console.log('Starting auto-save process...');
      try {
        const storyService = new ApiStoryService();
        const saveData = storybookToSaveData(storybook, originalText, characterImages);
        
        console.log('Save data prepared:', saveData);
        
        const savedStoryId = await storyService.saveStory(user.id, saveData);
        
        console.log('Story saved with ID:', savedStoryId);
        setStoryId(savedStoryId);
        setIsSaved(true);
        message.success('Story automatically saved to your library!');
      } catch (error) {
        console.error('Error auto-saving story:', error);
        message.warning('Could not save story automatically. You can still download it.');
      }
    };

    // Auto-save after a short delay to let the user see the story first
    const timer = setTimeout(autoSaveStory, 2000);
    return () => clearTimeout(timer);
  }, [user?.id, storybook, originalText, characterImages, isSaved]);

  const handleDeleteStory = async () => {
    if (!storyId || !user?.id) return;

    try {
      const storyService = new ApiStoryService();
      await storyService.deleteStory(storyId, user.id);
      
      setIsSaved(false);
      setStoryId(null);
      message.success('Story deleted from your library');
    } catch (error) {
      console.error('Error deleting story:', error);
      message.error('Failed to delete story');
    }
  };

  const goToNextPage = useCallback(() => {
    if (currentPage < storybook.pages.length - 1) {
      setCurrentPage(currentPage + 1);
      cancelSpeech();
    }
  }, [currentPage, storybook.pages.length, cancelSpeech]);

  const goToPrevPage = useCallback(() => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
      cancelSpeech();
    }
  }, [currentPage, cancelSpeech]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowLeft':
        case 'ArrowUp':
          e.preventDefault();
          goToPrevPage();
          break;
        case 'ArrowRight':
        case 'ArrowDown':
        case ' ':
          e.preventDefault();
          goToNextPage();
          break;
        case 'Escape':
          if (document.fullscreenElement) {
            document.exitFullscreen();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [goToNextPage, goToPrevPage]);

  if (!page) {
    return (
      <div style={{ 
        height: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        backgroundColor: '#1a1a1a',
        color: 'white'
      }}>
        <Text style={{ fontSize: '1.5rem', color: 'white' }}>
          Story page not found!
        </Text>
      </div>
    );
  }

  return (
    <>
      {/* Print Styles */}
      <div style={{ display: 'none' }}>
        {storybook.pages.map((p) => (
          <div 
            key={`print-${p.pageNumber}`}
            style={{ 
              width: '100%', 
              minHeight: '100vh', 
              padding: '3rem', 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              justifyContent: 'center', 
              gap: '2rem',
              pageBreakAfter: 'always'
            }}
          >
            {p.imageUrl && (
              <img 
                src={p.imageUrl} 
                alt={`Page ${p.pageNumber}`} 
                style={{ 
                  maxWidth: '70%', 
                  maxHeight: '60%', 
                  objectFit: 'contain'
                }} 
              />
            )}
            <div style={{ 
              textAlign: 'center', 
              fontSize: '1.4rem', 
              lineHeight: '1.8',
              maxWidth: '600px',
              fontFamily: 'Georgia, serif'
            }}>
              {p.text}
            </div>
          </div>
        ))}
      </div>

      {/* Full Screen Reader */}
      <div 
        ref={storybookContainerRef}
        onMouseMove={handleMouseMove}
        onClick={resetHideTimer}
        style={{ 
          height: '100vh',
          width: '100vw',
          backgroundColor: '#f8f6f0',
          display: 'flex',
          position: 'relative',
          overflow: 'hidden',
          fontFamily: 'Georgia, "Times New Roman", serif'
        }}
      >
        {/* Main Content Area */}
        <div style={{ 
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem',
          flexDirection: window.innerWidth < 768 ? 'column' : 'row'
        }}>
          {/* Left Page (Image) */}
          <div style={{ 
            flex: 1,
            height: window.innerWidth < 768 ? '45vh' : '90vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
            maxWidth: window.innerWidth < 768 ? '100%' : '50vw'
          }}>
            {page.imageUrl ? (
              <img 
                src={page.imageUrl} 
                alt={`Page ${page.pageNumber}`}
                style={{ 
                  maxWidth: '100%',
                  maxHeight: '100%',
                  objectFit: 'contain',
                  borderRadius: '8px',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
                }}
              />
            ) : (
              <div style={{ 
                width: '80%',
                height: '60%',
                backgroundColor: '#e8e8e8',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#666',
                fontSize: '1.2rem'
              }}>
                Loading illustration...
              </div>
            )}
          </div>

          {/* Book Spine */}
          {window.innerWidth >= 768 && (
            <div style={{ 
              width: '4px',
              height: '70vh',
              backgroundColor: '#d4c4a0',
              margin: '0 2rem',
              borderRadius: '2px'
            }} />
          )}

          {/* Right Page (Text) */}
          <div style={{ 
            flex: 1,
            height: window.innerWidth < 768 ? '45vh' : '90vh',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: window.innerWidth < 768 ? '2rem 1.5rem' : '4rem 3rem',
            backgroundColor: 'white',
            borderRadius: window.innerWidth < 768 ? '8px' : '0 8px 8px 0',
            boxShadow: '-2px 0 20px rgba(0,0,0,0.05)',
            position: 'relative',
            maxWidth: window.innerWidth < 768 ? '100%' : '50vw',
            overflow: 'hidden'
          }}>
            {/* Story Title (only on first page) */}
            {currentPage === 0 && (
              <Title 
                level={2} 
                style={{ 
                  textAlign: 'center',
                  marginBottom: '3rem',
                  fontSize: '2rem',
                  color: '#2c1810',
                  fontFamily: 'Georgia, serif',
                  fontWeight: 'normal'
                }}
              >
                {storybook.title}
              </Title>
            )}

            {/* Story Text */}
            <div style={{ 
              fontSize: '1.3rem',
              lineHeight: '2.2',
              color: '#2c1810',
              textAlign: 'justify',
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              overflow: 'auto'
            }}>
              <div style={{ 
                width: '100%',
                wordWrap: 'break-word',
                overflowWrap: 'break-word',
                hyphens: 'auto'
              }}>
                {words.map((word, index) => (
                  <span 
                    key={index} 
                    style={{
                      backgroundColor: index === highlightedWordIndex ? '#fff3cd' : 'transparent',
                      padding: '2px 1px',
                      borderRadius: '3px',
                      transition: 'background-color 0.3s ease'
                    }}
                  >
                    {word}{' '}
                  </span>
                ))}
              </div>
            </div>

            {/* Page Number */}
            <div style={{ 
              position: 'absolute',
              bottom: '2rem',
              right: '3rem',
              fontSize: '1rem',
              color: '#666',
              fontStyle: 'italic'
            }}>
              {currentPage + 1}
            </div>
          </div>
        </div>

        {/* Navigation Areas (Invisible Click Zones) */}
        <div 
          onClick={goToPrevPage}
          style={{ 
            position: 'absolute',
            left: 0,
            top: 0,
            width: '20%',
            height: '100%',
            cursor: currentPage > 0 ? 'pointer' : 'not-allowed',
            zIndex: 10
          }}
          title="Previous page (← or ↑)"
        />
        
        <div 
          onClick={goToNextPage}
          style={{ 
            position: 'absolute',
            right: 0,
            top: 0,
            width: '20%',
            height: '100%',
            cursor: currentPage < storybook.pages.length - 1 ? 'pointer' : 'not-allowed',
            zIndex: 10
          }}
          title="Next page (→ or ↓ or Space)"
        />

        {/* Floating Controls */}
        <div 
          style={{ 
            position: 'absolute',
            top: '2rem',
            right: '2rem',
            display: 'flex',
            gap: '0.5rem',
            opacity: showControls ? 1 : 0,
            transition: 'opacity 0.3s ease',
            zIndex: 100
          }}
        >
          <Button
            type="text"
            icon={<HomeOutlined />}
            onClick={onRestart}
            style={{ 
              backgroundColor: 'rgba(0,0,0,0.7)',
              color: 'white',
              border: 'none',
              borderRadius: '50%',
              width: '44px',
              height: '44px'
            }}
            title="Back to Dashboard"
          />

          {isSaved && (
            <Button
              type="text"
              icon={<DeleteOutlined />}
              onClick={handleDeleteStory}
              style={{ 
                backgroundColor: 'rgba(255, 77, 79, 0.9)',
                color: 'white',
                border: 'none',
                borderRadius: '50%',
                width: '44px',
                height: '44px'
              }}
              title="Delete from library"
            />
          )}
          
          <Button
            type="text"
            icon={isReading ? <PauseCircleOutlined /> : <SoundOutlined />}
            onClick={() => speak(page.text)}
            style={{ 
              backgroundColor: isReading ? 'rgba(255, 107, 107, 0.9)' : 'rgba(0,0,0,0.7)',
              color: 'white',
              border: 'none',
              borderRadius: '50%',
              width: '44px',
              height: '44px'
            }}
            title={isReading ? "Stop reading" : "Read aloud"}
          />

          <Button
            type="text"
            icon={<DownloadOutlined />}
            onClick={handleDownload}
            style={{ 
              backgroundColor: 'rgba(0,0,0,0.7)',
              color: 'white',
              border: 'none',
              borderRadius: '50%',
              width: '44px',
              height: '44px'
            }}
            title="Print/Download"
          />

          <Button
            type="text"
            icon={isFullScreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
            onClick={toggleFullScreen}
            style={{ 
              backgroundColor: 'rgba(0,0,0,0.7)',
              color: 'white',
              border: 'none',
              borderRadius: '50%',
              width: '44px',
              height: '44px'
            }}
            title="Toggle Fullscreen (Press Esc to exit)"
          />
        </div>

        {/* Page Progress Indicator */}
        <div 
          style={{ 
            position: 'absolute',
            bottom: '2rem',
            left: '50%',
            transform: 'translateX(-50%)',
            opacity: showControls ? 1 : 0,
            transition: 'opacity 0.3s ease',
            zIndex: 100
          }}
        >
          <div style={{ 
            backgroundColor: 'rgba(0,0,0,0.7)',
            color: 'white',
            padding: '8px 16px',
            borderRadius: '20px',
            fontSize: '0.9rem'
          }}>
            {currentPage + 1} of {storybook.pages.length}
          </div>
        </div>

        {/* Navigation Hints */}
        {showControls && (
          <>
            {currentPage > 0 && (
              <div style={{ 
                position: 'absolute',
                left: '2rem',
                top: '50%',
                transform: 'translateY(-50%)',
                opacity: 0.3,
                transition: 'opacity 0.3s ease'
              }}>
                <LeftOutlined style={{ fontSize: '2rem', color: '#666' }} />
              </div>
            )}
            
            {currentPage < storybook.pages.length - 1 && (
              <div style={{ 
                position: 'absolute',
                right: '2rem',
                top: '50%',
                transform: 'translateY(-50%)',
                opacity: 0.3,
                transition: 'opacity 0.3s ease'
              }}>
                <RightOutlined style={{ fontSize: '2rem', color: '#666' }} />
              </div>
            )}
          </>
        )}
      </div>

      <style>{`
        @media print {
          .print-hidden { display: none !important; }
          .print-only { display: block !important; }
        }
        @media screen {
          .print-only { display: none !important; }
        }
      `}</style>
    </>
  );
};

export default StorybookReader;