import React, { useState } from 'react';
import { Card, Typography, Form, Button, Input, message } from 'antd';
import { EditOutlined } from '@ant-design/icons';

const { Title, Paragraph } = Typography;
const { TextArea } = Input;

interface StoryInputScreenProps {
  onSubmit: (story: string) => void;
}

const StoryInputScreen: React.FC<StoryInputScreenProps> = ({ onSubmit }) => {
  const [story, setStory] = useState('');
  const [form] = Form.useForm();

  const handleSubmit = () => {
    if (story.trim().length > 50) {
      onSubmit(story);
    } else {
      message.error("Please enter a story with at least 50 characters.");
    }
  };

  return (
    <div style={{ padding: '3rem', textAlign: 'center', maxWidth: '800px', margin: '0 auto' }}>
      <EditOutlined style={{ fontSize: '3rem', color: '#1890ff', marginBottom: '1rem' }} />
      <Title level={2} style={{ color: '#1890ff', marginBottom: '0.5rem' }}>
        Tell us your story
      </Title>
      <Paragraph style={{ fontSize: '1.1rem', color: '#595959', marginBottom: '2rem' }}>
        Write or paste your story below. The more detail, the better the illustrations!
      </Paragraph>
      
      <Form form={form} onFinish={handleSubmit} layout="vertical">
        <Form.Item
          name="story"
          rules={[
            { required: true, message: 'Please enter your story!' },
            { min: 50, message: 'Story must be at least 50 characters long!' }
          ]}
        >
          <TextArea
            rows={12}
            placeholder="Once upon a time, in a land filled with candy castles and chocolate rivers..."
            value={story}
            onChange={(e) => setStory(e.target.value)}
            showCount
            style={{ fontSize: '1rem' }}
          />
        </Form.Item>
        
        <Form.Item>
          <Button 
            type="primary" 
            htmlType="submit" 
            size="large"
            disabled={story.trim().length < 50}
            style={{ minWidth: '200px', height: '50px', fontSize: '1.1rem' }}
          >
            Next: Add Characters
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default StoryInputScreen;
