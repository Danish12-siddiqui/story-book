import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { 
  Typography, 
  Button, 
  Space, 
  Card, 
  Row, 
  Col, 
  Progress,
  Tooltip,
  message
} from 'antd';
import { 
  LeftOutlined, 
  RightOutlined, 
  SoundOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
  DownloadOutlined,
  BookOutlined
} from '@ant-design/icons';
import { Storybook } from '../types';

const { Title, Paragraph, Text } = Typography;

interface StorybookReaderProps {
  storybook: Storybook;
  onRestart: () => void;
}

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

    if (!window.speechSynthesis) {
      message.error('Speech synthesis not supported in this browser');
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.8;
    utterance.pitch = 1.1;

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
      message.error('Error reading text aloud');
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
    message.info('Preparing your storybook for download...');
    setTimeout(() => window.print(), 500);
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

  if (!page) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem' }}>
        <Text type="danger" style={{ fontSize: '1.2rem' }}>
          Story page not found!
        </Text>
      </div>
    );
  }

  const progressPercent = ((currentPage + 1) / storybook.pages.length) * 100;

  return (
    <>
      {/* Print Styles */}
      <div style={{ display: 'none' }} className="print-only">
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <Title level={1} style={{ fontSize: '3rem', marginBottom: '1rem' }}>
            {storybook.title}
          </Title>
          <Paragraph style={{ fontSize: '1.2rem' }}>
            A story brought to life by you and AI.
          </Paragraph>
        </div>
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
                alt={`Illustration for page ${p.pageNumber}`} 
                style={{ 
                  maxWidth: '65%', 
                  maxHeight: '60%', 
                  objectFit: 'contain',
                  borderRadius: '8px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
                }} 
              />
            )}
            <Paragraph style={{ 
              textAlign: 'center', 
              fontSize: '1.5rem', 
              lineHeight: '1.8',
              maxWidth: '600px'
            }}>
              {p.text}
            </Paragraph>
            <div style={{ 
              position: 'absolute', 
              bottom: '2rem', 
              fontSize: '1.2rem', 
              fontWeight: 'bold' 
            }}>
              {p.pageNumber}
            </div>
          </div>
        ))}
      </div>

      {/* Main Reader Interface */}
      <div 
        ref={storybookContainerRef} 
        style={{ 
          minHeight: '100vh',
          backgroundColor: '#f0f2f5',
          padding: isFullScreen ? '2rem' : '1rem'
        }}
        className="print-hidden"
      >
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <Title level={2} style={{ color: '#1890ff', marginBottom: '0.5rem' }}>
              📚 {storybook.title}
            </Title>
            <Text type="secondary" style={{ fontSize: '1.1rem' }}>
              A story brought to life by you and AI
            </Text>
          </div>

          {/* Progress Bar */}
          <div style={{ marginBottom: '2rem' }}>
            <Progress 
              percent={progressPercent} 
              showInfo={false}
              strokeColor={{
                '0%': '#108ee9',
                '100%': '#87d068',
              }}
            />
            <Text style={{ display: 'block', textAlign: 'center', marginTop: '0.5rem', color: '#666' }}>
              Page {currentPage + 1} of {storybook.pages.length}
            </Text>
          </div>

          {/* Main Storybook Card */}
          <Card 
            style={{ 
              borderRadius: '16px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
              marginBottom: '2rem'
            }}
            styles={{ body: { padding: '2rem' } }}
            extra={
              <Space>
                <Tooltip title="Toggle Fullscreen">
                  <Button 
                    type="text" 
                    icon={isFullScreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
                    onClick={toggleFullScreen}
                  />
                </Tooltip>
                <Tooltip title="Download/Print">
                  <Button 
                    type="text" 
                    icon={<DownloadOutlined />}
                    onClick={handleDownload}
                  />
                </Tooltip>
              </Space>
            }
          >
            <Row gutter={[32, 32]} align="middle">
              {/* Image Section */}
              <Col xs={24} lg={12}>
                <div style={{ 
                  width: '100%',
                  aspectRatio: '4/3',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  backgroundColor: '#f5f5f5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {page.imageUrl ? (
                    <img 
                      src={page.imageUrl} 
                      alt={`Illustration for page ${page.pageNumber}`} 
                      style={{ 
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                      }}
                    />
                  ) : (
                    <div style={{ textAlign: 'center', color: '#999' }}>
                      <BookOutlined style={{ fontSize: '3rem', marginBottom: '1rem' }} />
                      <div>Image loading...</div>
                    </div>
                  )}
                </div>
              </Col>

              {/* Text Section */}
              <Col xs={24} lg={12}>
                <div style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  height: '100%',
                  minHeight: '300px'
                }}>
                  {/* Story Text */}
                  <div style={{ 
                    flex: 1,
                    marginBottom: '2rem',
                    fontSize: '1.1rem',
                    lineHeight: '1.8',
                    color: '#333'
                  }}>
                    {words.map((word, index) => (
                      <span 
                        key={index} 
                        style={{
                          backgroundColor: index === highlightedWordIndex ? '#fff2b8' : 'transparent',
                          padding: '2px 1px',
                          borderRadius: '2px',
                          transition: 'background-color 0.2s'
                        }}
                      >
                        {word}{' '}
                      </span>
                    ))}
                  </div>

                  {/* Controls */}
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    borderTop: '1px solid #f0f0f0',
                    paddingTop: '1rem'
                  }}>
                    <Button 
                      type="default"
                      icon={<LeftOutlined />}
                      onClick={goToPrevPage}
                      disabled={currentPage === 0}
                      size="large"
                    >
                      Previous
                    </Button>

                    <Space>
                      <Tooltip title={isReading ? "Stop reading" : "Read aloud"}>
                        <Button 
                          type={isReading ? "primary" : "default"}
                          icon={<SoundOutlined />}
                          onClick={() => speak(page.text)}
                          size="large"
                          loading={isReading}
                          style={{ 
                            backgroundColor: isReading ? '#ff7a45' : undefined,
                            borderColor: isReading ? '#ff7a45' : undefined
                          }}
                        />
                      </Tooltip>
                    </Space>

                    <Button 
                      type="default"
                      icon={<RightOutlined />}
                      onClick={goToNextPage}
                      disabled={currentPage === storybook.pages.length - 1}
                      size="large"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </Col>
            </Row>
          </Card>

          {/* Footer Actions */}
          <div style={{ textAlign: 'center' }}>
            <Button 
              type="primary" 
              size="large"
              onClick={onRestart}
              style={{ 
                minWidth: '200px',
                height: '50px',
                fontSize: '1.1rem'
              }}
            >
              Create Another Story ✨
            </Button>
          </div>
        </div>
      </div>

      <style jsx>{`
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