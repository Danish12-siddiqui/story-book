import React, { useState } from 'react';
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
  Empty
} from 'antd';
import { 
  PlusOutlined, 
  BookOutlined, 
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
  DashboardOutlined
} from '@ant-design/icons';
import { UserButton, useUser } from '@clerk/clerk-react';
import { useNavigate } from 'react-router-dom';

const { Header, Content, Sider } = Layout;
const { Title, Text } = Typography;

const Dashboard: React.FC = () => {
  const [selectedKey, setSelectedKey] = useState('dashboard');
  const { user } = useUser();
  const navigate = useNavigate();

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

  const mockStories = [
    {
      id: '1',
      title: 'The Adventures of Bella',
      status: 'completed',
      createdAt: '2024-01-15',
      pages: 8
    },
    {
      id: '2',
      title: 'Tommy\'s Space Journey',
      status: 'generating',
      createdAt: '2024-01-14',
      pages: 5
    }
  ];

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
                      {mockStories.length}
                    </Title>
                    <Text type="secondary">Total Stories</Text>
                  </div>
                </Card>
              </Col>
              <Col xs={24} sm={8}>
                <Card>
                  <div style={{ textAlign: 'center' }}>
                    <Title level={3} style={{ color: '#52c41a', margin: 0 }}>
                      {mockStories.filter(s => s.status === 'completed').length}
                    </Title>
                    <Text type="secondary">Completed</Text>
                  </div>
                </Card>
              </Col>
              <Col xs={24} sm={8}>
                <Card>
                  <div style={{ textAlign: 'center' }}>
                    <Title level={3} style={{ color: '#faad14', margin: 0 }}>
                      {mockStories.filter(s => s.status === 'generating').length}
                    </Title>
                    <Text type="secondary">In Progress</Text>
                  </div>
                </Card>
              </Col>
            </Row>

            <Card title="Recent Stories">
              {mockStories.length > 0 ? (
                <Row gutter={[16, 16]}>
                  {mockStories.map(story => (
                    <Col key={story.id} xs={24} sm={12} md={8}>
                      <Card 
                        size="small"
                        hoverable
                        actions={[
                          <Button type="text" size="small">View</Button>,
                          <Button type="text" size="small">Edit</Button>
                        ]}
                      >
                        <Card.Meta
                          title={story.title}
                          description={
                            <div>
                              <Text type="secondary">{story.pages} pages</Text>
                              <br />
                              <Text type="secondary">
                                Status: {story.status === 'completed' ? '✅ Complete' : '🔄 Generating'}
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
          <Card title="My Story Library">
            {mockStories.length > 0 ? (
              <div>
                {mockStories.map(story => (
                  <Card key={story.id} style={{ marginBottom: '1rem' }} size="small">
                    <Row justify="space-between" align="middle">
                      <Col>
                        <Title level={4} style={{ margin: 0 }}>
                          {story.title}
                        </Title>
                        <Text type="secondary">
                          Created on {story.createdAt} • {story.pages} pages • {story.status}
                        </Text>
                      </Col>
                      <Col>
                        <Space>
                          <Button>View</Button>
                          <Button>Download</Button>
                          <Button danger>Delete</Button>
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