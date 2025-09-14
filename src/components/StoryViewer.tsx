import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Button, 
  Typography,
  Spin,
  message,
  Layout,
  Space
} from 'antd';
import { 
  LeftOutlined, 
  RightOutlined, 
  ArrowLeftOutlined,
  EditOutlined
} from '@ant-design/icons';
import { ApiStoryService } from '../services/apiStoryService';
import { useUser } from '@clerk/clerk-react';

const { Title, Text } = Typography;
const { Content } = Layout;

const StoryViewer: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useUser();
  const navigate = useNavigate();
  
  const [story, setStory] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  
  const storyService = new ApiStoryService();

  useEffect(() => {
    if (id && user?.id) {
      loadStory();
    }
  }, [id, user?.id]);

  const loadStory = async () => {
    try {
      setLoading(true);
      const storyData = await storyService.getStoryById(id!, user?.id!);
      
      if (!storyData) {
        message.error('Story not found');
        navigate('/dashboard');
        return;
      }
      
      setStory(storyData);
    } catch (error) {
      console.error('Error loading story:', error);
      message.error('Failed to load story');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const nextPage = () => {
    if (story && currentPage < story.pages.length - 1) {
      setCurrentPage(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh' 
      }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!story) {
    return null;
  }

  const currentStoryPage = story.pages[currentPage];

  return (
    <Layout style={{ minHeight: '100vh', background: '#000' }}>
      {/* Navigation Header */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        background: 'rgba(0,0,0,0.8)',
        padding: '1rem 2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <Button 
          type="text" 
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate('/dashboard')}
          style={{ color: 'white' }}
        >
          Back to Dashboard
        </Button>
        
        <Title level={4} style={{ margin: 0, color: 'white' }}>
          {story.title}
        </Title>
        
        <Button 
          type="primary"
          icon={<EditOutlined />}
          onClick={() => navigate(`/edit/${story.id}`)}
        >
          Edit Story
        </Button>
      </div>

      {/* Story Content */}
      <Content style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '80px 2rem 2rem',
        background: '#000'
      }}>
        <div style={{
          maxWidth: '900px',
          width: '100%',
          textAlign: 'center'
        }}>
          {/* Story Image */}
          {currentStoryPage?.imageUrl && (
            <div style={{ marginBottom: '2rem' }}>
              <img 
                src={currentStoryPage.imageUrl}
                alt={`Page ${currentPage + 1}`}
                style={{
                  maxWidth: '100%',
                  maxHeight: '60vh',
                  borderRadius: '12px',
                  boxShadow: '0 8px 32px rgba(255, 255, 255, 0.1)'
                }}
              />
            </div>
          )}

          {/* Story Text */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.95)',
            borderRadius: '16px',
            padding: '2rem',
            marginBottom: '2rem',
            backdropFilter: 'blur(10px)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
          }}>
            <Text 
              style={{ 
                fontSize: '1.2rem', 
                lineHeight: '1.8',
                color: '#2c2c2c'
              }}
            >
              {currentStoryPage?.text}
            </Text>
          </div>

          {/* Navigation Controls */}
          <Space size="large">
            <Button 
              type="primary"
              icon={<LeftOutlined />}
              size="large"
              disabled={currentPage === 0}
              onClick={prevPage}
              style={{
                borderRadius: '50px',
                minWidth: '120px'
              }}
            >
              Previous
            </Button>

            <div style={{ color: 'white', fontSize: '1.1rem' }}>
              Page {currentPage + 1} of {story.pages.length}
            </div>

            <Button 
              type="primary"
              icon={<RightOutlined />}
              size="large"
              disabled={currentPage === story.pages.length - 1}
              onClick={nextPage}
              style={{
                borderRadius: '50px',
                minWidth: '120px'
              }}
            >
              Next
            </Button>
          </Space>
        </div>
      </Content>
    </Layout>
  );
};

export default StoryViewer;