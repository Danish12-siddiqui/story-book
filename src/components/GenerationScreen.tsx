import React from 'react';
import { Typography, Spin, Space, Progress, Card } from 'antd';
import { 
  BookOutlined, 
  StarOutlined, 
  ThunderboltOutlined,
  PictureOutlined 
} from '@ant-design/icons';

const { Title, Paragraph } = Typography;

interface GenerationScreenProps {
  progress: string;
}

const GenerationScreen: React.FC<GenerationScreenProps> = ({ progress }) => {
  // Calculate a rough progress percentage based on the progress text
  const getProgressPercentage = (progressText: string): number => {
    if (progressText.toLowerCase().includes('analyzing')) return 20;
    if (progressText.toLowerCase().includes('creating')) return 40;
    if (progressText.toLowerCase().includes('generating')) return 60;
    if (progressText.toLowerCase().includes('illustrating')) return 80;
    if (progressText.toLowerCase().includes('finalizing')) return 95;
    return 10;
  };

  const progressSteps = [
    {
      icon: <BookOutlined style={{ fontSize: '1.5rem', color: '#1890ff' }} />,
      title: 'Analyzing Story',
      description: 'Understanding your narrative structure'
    },
    {
      icon: <StarOutlined style={{ fontSize: '1.5rem', color: '#1890ff' }} />,
      title: 'Creating Characters',
      description: 'Building your story heroes'
    },
    {
      icon: <PictureOutlined style={{ fontSize: '1.5rem', color: '#1890ff' }} />,
      title: 'Generating Illustrations',
      description: 'Creating magical artwork'
    },
    {
      icon: <ThunderboltOutlined style={{ fontSize: '1.5rem', color: '#1890ff' }} />,
      title: 'Finalizing Book',
      description: 'Putting everything together'
    }
  ];

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      minHeight: '60vh',
      padding: '3rem',
      textAlign: 'center'
    }}>
      <Space direction="vertical" size="large" style={{ width: '100%', maxWidth: '600px' }}>
        {/* Main Spinner */}
        <div style={{ marginBottom: '2rem' }}>
          <Spin 
            size="large" 
            style={{ 
              fontSize: '4rem',
              color: '#1890ff'
            }} 
          />
        </div>

        {/* Title */}
        <Title level={2} style={{ color: '#1890ff', marginBottom: '1rem' }}>
          ✨ Building Your Magical Story...
        </Title>

        {/* Progress Text */}
        <Paragraph 
          style={{ 
            fontSize: '1.2rem', 
            color: '#595959',
            minHeight: '2rem',
            marginBottom: '2rem',
            fontWeight: 500
          }}
        >
          {progress || 'Starting the magic...'}
        </Paragraph>

        {/* Progress Bar */}
        <Progress 
          percent={getProgressPercentage(progress)} 
          strokeColor={{
            '0%': '#108ee9',
            '100%': '#87d068',
          }}
          showInfo={false}
          style={{ marginBottom: '3rem' }}
        />

        {/* Progress Steps Grid */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '1rem',
          width: '100%',
          marginTop: '2rem'
        }}>
          {progressSteps.map((step, index) => (
            <Card 
              key={index}
              size="small"
              style={{
                backgroundColor: '#f8f9fa',
                border: '1px solid #e8e8e8',
                borderRadius: '8px'
              }}
              styles={{ body: { padding: '1rem' } }}
            >
              <Space direction="vertical" size="small" style={{ textAlign: 'center' }}>
                {step.icon}
                <Title level={5} style={{ margin: 0, color: '#1890ff' }}>
                  {step.title}
                </Title>
                <Paragraph 
                  style={{ 
                    margin: 0, 
                    fontSize: '0.8rem', 
                    color: '#666',
                    opacity: 0.8 
                  }}
                >
                  {step.description}
                </Paragraph>
              </Space>
            </Card>
          ))}
        </div>

        {/* Fun Facts */}
        <Card 
          style={{ 
            backgroundColor: '#e6f7ff', 
            border: '1px solid #91d5ff',
            marginTop: '2rem'
          }}
          styles={{ body: { padding: '1.5rem' } }}
        >
          <Space direction="vertical" size="small">
            <Title level={4} style={{ color: '#0050b3', margin: 0 }}>
              🎨 Did you know?
            </Title>
            <Paragraph style={{ color: '#0050b3', margin: 0, fontSize: '0.9rem' }}>
              Our AI analyzes thousands of storytelling patterns to create the perfect narrative flow for your personalized storybook!
            </Paragraph>
          </Space>
        </Card>

        {/* Estimated Time */}
        <Paragraph 
          style={{ 
            color: '#8c8c8c', 
            fontSize: '0.9rem',
            marginTop: '1rem',
            fontStyle: 'italic'
          }}
        >
          ⏱️ This usually takes 2-3 minutes
        </Paragraph>
      </Space>
    </div>
  );
};

export default GenerationScreen;