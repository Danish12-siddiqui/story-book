import React from 'react';
import { Button, Typography, Row, Col, Card, Space } from 'antd';
import { BookOutlined, ThunderboltOutlined, UserOutlined, StarOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Title, Paragraph } = Typography;

const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <BookOutlined style={{ fontSize: '2rem', color: '#1890ff' }} />,
      title: 'AI Story Generation',
      description: 'Transform your ideas into beautifully crafted stories using advanced AI technology.'
    },
    {
      icon: <ThunderboltOutlined style={{ fontSize: '2rem', color: '#1890ff' }} />,
      title: 'Custom Illustrations',
      description: 'Generate unique illustrations based on your characters and story elements.'
    },
    {
      icon: <UserOutlined style={{ fontSize: '2rem', color: '#1890ff' }} />,
      title: 'Character Integration',
      description: 'Upload photos to create personalized characters in your stories.'
    },
    {
      icon: <StarOutlined style={{ fontSize: '2rem', color: '#1890ff' }} />,
      title: 'Professional Quality',
      description: 'Create publication-ready storybooks with professional formatting.'
    }
  ];

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f0f2f5' }}>
      {/* Navigation */}
      <div style={{ 
        padding: '1rem 2rem', 
        backgroundColor: 'white', 
        borderBottom: '1px solid #d9d9d9',
        position: 'sticky',
        top: 0,
        zIndex: 1000
      }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={3} style={{ margin: 0, color: '#1890ff' }}>
              StorybookAI
            </Title>
          </Col>
          <Col>
            <Space>
              <Button type="text" onClick={() => navigate('/auth/sign-in')}>
                Sign In
              </Button>
              <Button type="primary" onClick={() => navigate('/auth/sign-up')}>
                Get Started
              </Button>
            </Space>
          </Col>
        </Row>
      </div>

      {/* Hero Section */}
      <div style={{ padding: '4rem 2rem', textAlign: 'center' }}>
        <Row justify="center">
          <Col xs={24} md={18} lg={16}>
            <Title level={1} style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>
              Create Magical Stories with AI
            </Title>
            <Paragraph style={{ fontSize: '1.2rem', marginBottom: '2rem', color: '#595959' }}>
              Turn your family stories and photos into beautifully illustrated, 
              personalized storybooks with the power of artificial intelligence.
            </Paragraph>
            <Space size="large">
              <Button 
                type="primary" 
                size="large" 
                onClick={() => navigate('/auth/sign-up')}
                style={{ padding: '0 2rem', height: '3rem', fontSize: '1.1rem' }}
              >
                Start Creating Free
              </Button>
              <Button 
                size="large" 
                onClick={() => navigate('#features')}
                style={{ height: '3rem', fontSize: '1.1rem' }}
              >
                Learn More
              </Button>
            </Space>
          </Col>
        </Row>
      </div>

      {/* Features Section */}
      <div id="features" style={{ padding: '4rem 2rem', backgroundColor: 'white' }}>
        <Row justify="center">
          <Col xs={24} lg={20}>
            <Title level={2} style={{ textAlign: 'center', marginBottom: '3rem' }}>
              Why Choose StorybookAI?
            </Title>
            <Row gutter={[32, 32]}>
              {features.map((feature, index) => (
                <Col key={index} xs={24} sm={12} lg={6}>
                  <Card 
                    style={{ 
                      textAlign: 'center', 
                      height: '100%',
                      border: 'none',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                    }}
                  >
                    <div style={{ marginBottom: '1rem' }}>
                      {feature.icon}
                    </div>
                    <Title level={4}>{feature.title}</Title>
                    <Paragraph style={{ color: '#595959' }}>
                      {feature.description}
                    </Paragraph>
                  </Card>
                </Col>
              ))}
            </Row>
          </Col>
        </Row>
      </div>

      {/* CTA Section */}
      <div style={{ padding: '4rem 2rem', backgroundColor: '#1890ff', textAlign: 'center' }}>
        <Row justify="center">
          <Col xs={24} md={16}>
            <Title level={2} style={{ color: 'white', marginBottom: '1rem' }}>
              Ready to Create Your Story?
            </Title>
            <Paragraph style={{ color: 'white', fontSize: '1.1rem', marginBottom: '2rem' }}>
              Join thousands of users creating amazing personalized storybooks with AI
            </Paragraph>
            <Button 
              type="primary" 
              size="large"
              onClick={() => navigate('/auth/sign-up')}
              style={{ 
                backgroundColor: 'white', 
                color: '#1890ff',
                border: 'none',
                padding: '0 2rem',
                height: '3rem',
                fontSize: '1.1rem'
              }}
            >
              Get Started Today
            </Button>
          </Col>
        </Row>
      </div>

      {/* Footer */}
      <div style={{ padding: '2rem', backgroundColor: '#001529', color: 'white', textAlign: 'center' }}>
        <Paragraph style={{ color: 'white', margin: 0 }}>
          © 2024 StorybookAI. All rights reserved.
        </Paragraph>
      </div>
    </div>
  );
};

export default LandingPage;