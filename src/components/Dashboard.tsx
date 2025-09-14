import React, { useState, useEffect } from 'react';
import { 
  Layout, 
  Menu, 
  Button, 
  Typography, 
  Card, 
  Row, 
  Col, 
  Space,
  Avatar,
  Dropdown,
  Divider,
  Empty,
  message,
  Popconfirm
} from 'antd';
import { 
  PlusOutlined, 
  BookOutlined, 
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
  DashboardOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined
} from '@ant-design/icons';
import { UserButton, useUser } from '@clerk/clerk-react';
import { useNavigate } from 'react-router-dom';
import { ApiStoryService } from '../services/apiStoryService';

const { Header, Content, Sider } = Layout;
const { Title, Text } = Typography;

const Dashboard: React.FC = () => {
  const [selectedKey, setSelectedKey] = useState('dashboard');
  const [stories, setStories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useUser();
  const navigate = useNavigate();

  const storyService = new ApiStoryService();

  const menuItems = [
    {
      key: 'dashboard',
      icon: <DashboardOutlined />,
      label: 'Dashboard',
    },
    {
      key: 'stories',
      icon: <BookOutlined />,
      label: 'My Stories',
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: 'Settings',
    },
  ];

  useEffect(() => {
    if (user?.id) {
      loadUserStories();
    }
  }, [user?.id]);

  const loadUserStories = async () => {
    try {
      setLoading(true);
      const userStories = await storyService.getUserStories(user?.id!);
      setStories(userStories);
    } catch (error) {
      console.error('Error loading stories:', error);
      message.error('Failed to load stories');
    } finally {
      setLoading(false);
    }
  };

  const handleViewStory = (storyId: string) => {
    navigate(`/story/${storyId}`);
  };

  const handleEditStory = (storyId: string) => {
    navigate(`/edit/${storyId}`);
  };

  const handleDeleteStory = async (storyId: string) => {
    try {
      setLoading(true);
      await storyService.deleteStory(storyId, user?.id!);
      message.success('Story deleted successfully');
      await loadUserStories(); // Reload stories
    } catch (error) {
      console.error('Error deleting story:', error);
      message.error('Failed to delete story');
    } finally {
      setLoading(false);
    }
  };

  const renderContent = () => {
    switch (selectedKey) {
      case 'dashboard':
        return (
          <div>
            <Row gutter={[24, 24]} style={{ marginBottom: '2rem' }}>
              <Col span={24}>
                <Card>
                  <Row justify="space-between" align="middle">
                    <Col>
                      <Title level={2} style={{ margin: 0 }}>
                        Welcome back, {user?.firstName || 'User'}!
                      </Title>
                      <Text type="secondary">
                        Ready to create some magical stories today?
                      </Text>
                    </Col>
                    <Col>
                      <Button 
                        type="primary" 
                        size="large" 
                        icon={<PlusOutlined />}
                        onClick={() => navigate('/create')}
                      >
                        Create New Story
                      </Button>
                    </Col>
                  </Row>
                </Card>
              </Col>
            </Row>

            <Row gutter={[24, 24]} style={{ marginBottom: '2rem' }}>
              <Col xs={24} sm={8}>
                <Card>
                  <div style={{ textAlign: 'center' }}>
                    <Title level={3} style={{ color: '#1890ff', margin: 0 }}>
                      {stories.length}
                    </Title>
                    <Text type="secondary">Total Stories</Text>
                  </div>
                </Card>
              </Col>
              <Col xs={24} sm={8}>
                <Card>
                  <div style={{ textAlign: 'center' }}>
                    <Title level={3} style={{ color: '#52c41a', margin: 0 }}>
                      {stories.filter(s => s.status === 'completed').length}
                    </Title>
                    <Text type="secondary">Completed</Text>
                  </div>
                </Card>
              </Col>
              <Col xs={24} sm={8}>
                <Card>
                  <div style={{ textAlign: 'center' }}>
                    <Title level={3} style={{ color: '#faad14', margin: 0 }}>
                      {stories.filter(s => s.status === 'generating').length}
                    </Title>
                    <Text type="secondary">In Progress</Text>
                  </div>
                </Card>
              </Col>
            </Row>

            <Card title="Recent Stories" loading={loading}>
              {stories.length > 0 ? (
                <Row gutter={[16, 16]}>
                  {stories.slice(0, 6).map(story => (
                    <Col key={story.id} xs={24} sm={12} md={8}>
                      <Card 
                        size="small"
                        hoverable
                        actions={[
                          <Button 
                            type="text" 
                            size="small"
                            icon={<EyeOutlined />}
                            onClick={() => handleViewStory(story.id)}
                          >
                            View
                          </Button>,
                          <Button 
                            type="text" 
                            size="small"
                            icon={<EditOutlined />}
                            onClick={() => handleEditStory(story.id)}
                          >
                            Edit
                          </Button>,
                          <Popconfirm
                            title="Delete story?"
                            description="This action cannot be undone."
                            onConfirm={() => handleDeleteStory(story.id)}
                            okText="Delete"
                            cancelText="Cancel"
                          >
                            <Button 
                              type="text" 
                              size="small"
                              danger
                              icon={<DeleteOutlined />}
                            >
                              Delete
                            </Button>
                          </Popconfirm>
                        ]}
                      >
                        <Card.Meta
                          title={story.title}
                          description={
                            <div>
                              <Text type="secondary">{story.pages?.length || 0} pages</Text>
                              <br />
                              <Text type="secondary">
                                Status: {story.status === 'completed' ? '✅ Complete' : '🔄 Generating'}
                              </Text>
                              <br />
                              <Text type="secondary">
                                {new Date(story.createdAt).toLocaleDateString()}
                              </Text>
                            </div>
                          }
                        />
                      </Card>
                    </Col>
                  ))}
                </Row>
              ) : (
                <Empty 
                  description="No stories yet"
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                >
                  <Button 
                    type="primary" 
                    onClick={() => navigate('/create')}
                  >
                    Create Your First Story
                  </Button>
                </Empty>
              )}
            </Card>
          </div>
        );

      case 'stories':
        return (
          <Card title="My Story Library" loading={loading}>
            {stories.length > 0 ? (
              <div>
                {stories.map(story => (
                  <Card key={story.id} style={{ marginBottom: '1rem' }} size="small">
                    <Row justify="space-between" align="middle">
                      <Col>
                        <Title level={4} style={{ margin: 0 }}>
                          {story.title}
                        </Title>
                        <Text type="secondary">
                          Created on {new Date(story.createdAt).toLocaleDateString()} • {story.pages?.length || 0} pages • {story.status}
                        </Text>
                      </Col>
                      <Col>
                        <Space>
                          <Button 
                            icon={<EyeOutlined />}
                            onClick={() => handleViewStory(story.id)}
                          >
                            View
                          </Button>
                          <Button 
                            icon={<EditOutlined />}
                            onClick={() => handleEditStory(story.id)}
                          >
                            Edit
                          </Button>
                          <Popconfirm
                            title="Delete story?"
                            description="This action cannot be undone."
                            onConfirm={() => handleDeleteStory(story.id)}
                            okText="Delete"
                            cancelText="Cancel"
                          >
                            <Button danger icon={<DeleteOutlined />}>
                              Delete
                            </Button>
                          </Popconfirm>
                        </Space>
                      </Col>
                    </Row>
                  </Card>
                ))}
              </div>
            ) : (
              <Empty description="No stories found" />
            )}
          </Card>
        );

      case 'settings':
        return (
          <Card title="Account Settings">
            <div style={{ maxWidth: '500px' }}>
              <Title level={4}>Profile Information</Title>
              <div style={{ marginBottom: '1rem' }}>
                <Text strong>Email: </Text>
                <Text>{user?.primaryEmailAddress?.emailAddress}</Text>
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <Text strong>Name: </Text>
                <Text>{user?.firstName} {user?.lastName}</Text>
              </div>
              <Divider />
              <Title level={4}>Subscription</Title>
              <Text>Free Plan - Upgrade to unlock more features</Text>
              <br />
              <Button type="primary" style={{ marginTop: '1rem' }}>
                Upgrade Plan
              </Button>
            </div>
          </Card>
        );

      default:
        return null;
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
        <Title level={3} style={{ margin: 0, color: '#1890ff' }}>
          StorybookAI
        </Title>
        
        <Space>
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
        </Space>
      </Header>
      
      <Layout>
        <Sider 
          width={250} 
          style={{ 
            backgroundColor: 'white',
            borderRight: '1px solid #d9d9d9'
          }}
        >
          <Menu
            mode="inline"
            selectedKeys={[selectedKey]}
            onClick={({ key }) => setSelectedKey(key)}
            style={{ height: '100%', borderRight: 0, paddingTop: '1rem' }}
            items={menuItems}
          />
        </Sider>
        
        <Layout style={{ padding: '2rem' }}>
          <Content style={{ backgroundColor: 'transparent' }}>
            {renderContent()}
          </Content>
        </Layout>
      </Layout>
    </Layout>
  );
};

export default Dashboard;