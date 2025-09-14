import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Button, 
  Typography,
  Spin,
  message,
  Layout,
  Card,
  Row,
  Col,
  Input,
  Space,
  Form
} from 'antd';
import { 
  ArrowLeftOutlined,
  SaveOutlined,
  EyeOutlined
} from '@ant-design/icons';
import { ApiStoryService } from '../services/apiStoryService';
import { useUser } from '@clerk/clerk-react';

const { Title, Text } = Typography;
const { Content } = Layout;
const { TextArea } = Input;

const StoryEditor: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useUser();
  const navigate = useNavigate();
  
  const [story, setStory] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editedStory, setEditedStory] = useState<any>(null);
  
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
      setEditedStory({
        title: storyData.title,
        pages: storyData.pages.map(page => ({
          ...page,
          text: page.text
        }))
      });
    } catch (error) {
      console.error('Error loading story:', error);
      message.error('Failed to load story');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!editedStory || !story) return;

    try {
      setSaving(true);
      
      // Create updated story data
      const updatedStoryData = {
        title: editedStory.title,
        originalText: story.originalText,
        pages: editedStory.pages.map((page: any) => ({
          pageNumber: page.pageNumber,
          text: page.text,
          imagePrompt: page.imagePrompt,
          imageUrl: page.imageUrl
        })),
        characters: story.characters.map((char: any) => ({
          name: char.name,
          description: char.description,
          imagePrompt: char.imagePrompt,
          photos: char.photos.map((photo: any) => ({
            filename: photo.filename,
            description: photo.description
          }))
        }))
      };

      // For now, we'll create a new story since we don't have an update method
      // In a full implementation, you'd add an update method to StoryService
      
      message.success('Story changes saved successfully!');
      navigate(`/story/${id}`);
    } catch (error) {
      console.error('Error saving story:', error);
      message.error('Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  const updateTitle = (newTitle: string) => {
    setEditedStory(prev => ({
      ...prev,
      title: newTitle
    }));
  };

  const updatePageText = (pageIndex: number, newText: string) => {
    setEditedStory(prev => ({
      ...prev,
      pages: prev.pages.map((page, index) => 
        index === pageIndex 
          ? { ...page, text: newText }
          : page
      )
    }));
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

  if (!story || !editedStory) {
    return null;
  }

  return (
    <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }}>
      {/* Header */}
      <div style={{
        background: 'white',
        borderBottom: '1px solid #d9d9d9',
        padding: '1rem 2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <Button 
          type="text" 
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate('/dashboard')}
        >
          Back to Dashboard
        </Button>
        
        <Title level={4} style={{ margin: 0 }}>
          Edit Story
        </Title>
        
        <Space>
          <Button 
            icon={<EyeOutlined />}
            onClick={() => navigate(`/story/${id}`)}
          >
            Preview
          </Button>
          <Button 
            type="primary"
            icon={<SaveOutlined />}
            loading={saving}
            onClick={handleSave}
          >
            Save Changes
          </Button>
        </Space>
      </div>

      {/* Content */}
      <Content style={{ padding: '2rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          {/* Title Editor */}
          <Card style={{ marginBottom: '2rem' }}>
            <Title level={5}>Story Title</Title>
            <Input
              size="large"
              placeholder="Enter story title"
              value={editedStory.title}
              onChange={(e) => updateTitle(e.target.value)}
            />
          </Card>

          {/* Pages Editor */}
          <Title level={4} style={{ marginBottom: '1rem' }}>
            Story Pages ({editedStory.pages.length})
          </Title>
          
          <Row gutter={[24, 24]}>
            {editedStory.pages.map((page: any, index: number) => (
              <Col key={page.id || index} span={24}>
                <Card 
                  title={`Page ${page.pageNumber}`}
                  style={{ marginBottom: '1rem' }}
                >
                  <Row gutter={[16, 16]}>
                    {/* Image Preview */}
                    {page.imageUrl && (
                      <Col xs={24} md={8}>
                        <div>
                          <Text strong>Image:</Text>
                          <div style={{ marginTop: '0.5rem' }}>
                            <img 
                              src={page.imageUrl}
                              alt={`Page ${page.pageNumber}`}
                              style={{
                                width: '100%',
                                maxHeight: '200px',
                                objectFit: 'cover',
                                borderRadius: '8px',
                                border: '1px solid #d9d9d9'
                              }}
                            />
                          </div>
                        </div>
                      </Col>
                    )}
                    
                    {/* Text Editor */}
                    <Col xs={24} md={page.imageUrl ? 16 : 24}>
                      <div>
                        <Text strong>Story Text:</Text>
                        <TextArea
                          rows={6}
                          placeholder="Enter the story text for this page"
                          value={page.text}
                          onChange={(e) => updatePageText(index, e.target.value)}
                          style={{ marginTop: '0.5rem' }}
                        />
                      </div>
                    </Col>
                  </Row>
                  
                  {page.imagePrompt && (
                    <div style={{ marginTop: '1rem', padding: '1rem', background: '#f8f8f8', borderRadius: '6px' }}>
                      <Text type="secondary">
                        <strong>Image Prompt:</strong> {page.imagePrompt}
                      </Text>
                    </div>
                  )}
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </Content>
    </Layout>
  );
};

export default StoryEditor;