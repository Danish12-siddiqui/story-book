import React, { useState } from 'react';
import { Layout, Button, Typography, Steps } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { UserButton, useUser } from '@clerk/clerk-react';

// Import existing components (we'll need to update their imports)
import StoryInputScreen from './StoryInputScreen';
import CharacterSetupScreen from './CharacterSetupScreen';
import GenerationScreen from './GenerationScreen';
import StorybookReader from './StorybookReader';

// Import existing types and hooks
import { AppState, CharacterImage, Storybook } from '../types';
import { useStoryGenerator } from '../hooks/useStoryGenerator';

const { Header, Content } = Layout;
const { Title, Text } = Typography;
const { Step } = Steps;

const StoryCreator: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const [appState, setAppState] = useState<AppState>(AppState.STORY_INPUT);
  const [storyText, setStoryText] = useState<string>('');
  const [characterImages, setCharacterImages] = useState<CharacterImage[]>([]);
  const [storybook, setStorybook] = useState<Storybook | null>(null);

  const { isGenerating, progress, generateStorybook } = useStoryGenerator();

  const handleStorySubmit = (text: string) => {
    setStoryText(text);
    setAppState(AppState.CHARACTER_SETUP);
  };

  const handleCharacterSubmit = async (photos: CharacterImage[]) => {
    setCharacterImages(photos);
    setAppState(AppState.GENERATING);
    const result = await generateStorybook(storyText, photos);
    if (result) {
      setStorybook(result);
      setAppState(AppState.VIEWING_STORY);
    } else {
      alert('There was an error generating your storybook. Please try again.');
      setAppState(AppState.CHARACTER_SETUP);
    }
  };

  const handleRestart = () => {
    setStoryText('');
    setCharacterImages([]);
    setStorybook(null);
    setAppState(AppState.STORY_INPUT);
  };

  const getStepFromState = (state: AppState): number => {
    switch (state) {
      case AppState.STORY_INPUT:
        return 0;
      case AppState.CHARACTER_SETUP:
        return 1;
      case AppState.GENERATING:
        return 2;
      case AppState.VIEWING_STORY:
        return 3;
      default:
        return 0;
    }
  };

  const renderContent = () => {
    switch (appState) {
      case AppState.STORY_INPUT:
        return <StoryInputScreen onSubmit={handleStorySubmit} />;
      case AppState.CHARACTER_SETUP:
        return <CharacterSetupScreen onSubmit={handleCharacterSubmit} />;
      case AppState.GENERATING:
        return <GenerationScreen progress={progress} />;
      case AppState.VIEWING_STORY:
        return storybook && (
          <StorybookReader 
            storybook={storybook} 
            originalText={storyText}
            characterImages={characterImages}
            onRestart={handleRestart} 
          />
        );
      default:
        return <StoryInputScreen onSubmit={handleStorySubmit} />;
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ 
        padding: '0 2rem', 
        backgroundColor: 'white',
        borderBottom: '1px solid #d9d9d9',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Button 
            type="text" 
            icon={<ArrowLeftOutlined />} 
            onClick={() => navigate('/dashboard')}
          >
            Back to Dashboard
          </Button>
          <Title level={3} style={{ margin: 0, color: '#1890ff' }}>
            Story Creator
          </Title>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Text>Hello, {user?.firstName}</Text>
          <UserButton 
            appearance={{
              elements: {
                avatarBox: {
                  width: '40px',
                  height: '40px'
                }
              }
            }}
          />
        </div>
      </Header>
      
      <Layout style={{ backgroundColor: '#f0f2f5' }}>
        <Content style={{ padding: '2rem' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            {/* Progress Steps */}
            <div style={{ 
              backgroundColor: 'white', 
              padding: '2rem', 
              borderRadius: '8px',
              marginBottom: '2rem',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}>
              <Steps 
                current={getStepFromState(appState)} 
                style={{ marginBottom: '2rem' }}
              >
                <Step title="Story Input" description="Write your story" />
                <Step title="Characters" description="Add character photos" />
                <Step title="Generation" description="AI creates your book" />
                <Step title="Preview" description="Review & download" />
              </Steps>
            </div>

            {/* Main Content */}
            <div style={{ 
              backgroundColor: 'white', 
              borderRadius: '8px',
              minHeight: '500px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}>
              {renderContent()}
            </div>
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default StoryCreator;