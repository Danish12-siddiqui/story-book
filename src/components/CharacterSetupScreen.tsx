import React, { useState } from 'react';
import { 
  Typography, 
  Row, 
  Col, 
  Upload, 
  Button, 
  Input, 
  Card, 
  message,
  Space
} from 'antd';
import { 
  PlusOutlined, 
  DeleteOutlined, 
  CameraOutlined,
  UserOutlined
} from '@ant-design/icons';
import type { UploadProps } from 'antd';
import { CharacterImage } from '../types';

const { Title, Paragraph } = Typography;
const { TextArea } = Input;

interface CharacterSetupScreenProps {
  onSubmit: (photos: CharacterImage[]) => void;
}

interface ImageSlot {
  id: number;
  file: File | null;
  previewUrl: string | null;
  description: string;
}

const CharacterSetupScreen: React.FC<CharacterSetupScreenProps> = ({ onSubmit }) => {
  const [imageSlots, setImageSlots] = useState<ImageSlot[]>([
    { id: Date.now(), file: null, previewUrl: null, description: '' }
  ]);

  const handleFileChange = (file: File, id: number) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setImageSlots(prev =>
        prev.map(slot =>
          slot.id === id ? { ...slot, file, previewUrl: reader.result as string } : slot
        )
      );
    };
    reader.readAsDataURL(file);
    return false; // Prevent default upload behavior
  };

  const handleDescriptionChange = (value: string, id: number) => {
    setImageSlots(prev => 
      prev.map(slot => slot.id === id ? { ...slot, description: value } : slot)
    );
  };

  const handleAddSlot = () => {
    if (imageSlots.length < 3) {
      setImageSlots(prev => [...prev, { 
        id: Date.now(), 
        file: null, 
        previewUrl: null, 
        description: '' 
      }]);
    }
  };

  const handleRemoveSlot = (id: number) => {
    setImageSlots(prev => {
      const filtered = prev.filter(slot => slot.id !== id);
      // Always keep at least one empty slot
      return filtered.length === 0 
        ? [{ id: Date.now(), file: null, previewUrl: null, description: '' }]
        : filtered;
    });
  };

  const handleSubmit = () => {
    const validImages: CharacterImage[] = imageSlots
      .filter(slot => slot.file)
      .map(slot => ({ photo: slot.file!, description: slot.description }));
    
    if (validImages.length === 0) {
      message.error('Please upload at least one character photo!');
      return;
    }

    onSubmit(validImages);
  };

  const hasValidUploads = imageSlots.some(slot => slot.file);

  const createUploadProps = (slotId: number): UploadProps => ({
    accept: 'image/*',
    showUploadList: false,
    beforeUpload: (file) => {
      handleFileChange(file, slotId);
      return false; // Prevent auto upload
    },
    onChange: () => {}, // Required to prevent console warnings
  });

  return (
    <div style={{ padding: '3rem', textAlign: 'center', maxWidth: '900px', margin: '0 auto' }}>
      <UserOutlined style={{ fontSize: '3rem', color: '#1890ff', marginBottom: '1rem' }} />
      
      <Title level={2} style={{ color: '#1890ff', marginBottom: '0.5rem' }}>
        Create Your Character
      </Title>
      
      <Paragraph style={{ fontSize: '1.1rem', color: '#595959', marginBottom: '3rem' }}>
        Upload up to 3 photos of a parent or loved one to be the hero of the story!
      </Paragraph>

      <Row gutter={[24, 24]} style={{ marginBottom: '3rem' }}>
        {imageSlots.map((slot) => (
          <Col key={slot.id} xs={24} md={8}>
            <Card 
              style={{ 
                height: '100%',
                backgroundColor: '#fafafa',
                border: '2px dashed #d9d9d9'
              }}
              styles={{ body: { padding: '1rem' } }}
            >
              <div style={{ marginBottom: '1rem' }}>
                {slot.previewUrl ? (
                  <div style={{ position: 'relative' }}>
                    <img 
                      src={slot.previewUrl} 
                      alt="Character preview" 
                      style={{ 
                        width: '100%', 
                        height: '200px', 
                        objectFit: 'cover',
                        borderRadius: '8px'
                      }} 
                    />
                    <Button
                      type="primary"
                      danger
                      shape="circle"
                      size="small"
                      icon={<DeleteOutlined />}
                      onClick={() => handleRemoveSlot(slot.id)}
                      style={{
                        position: 'absolute',
                        top: '-8px',
                        right: '-8px'
                      }}
                      title="Remove photo"
                    />
                  </div>
                ) : (
                  <Upload
                    {...createUploadProps(slot.id)}
                  >
                    <div style={{
                      height: '200px',
                      border: '2px dashed #d9d9d9',
                      borderRadius: '8px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      backgroundColor: 'white',
                      transition: 'all 0.3s'
                    }}>
                      <CameraOutlined style={{ fontSize: '2rem', color: '#bfbfbf', marginBottom: '0.5rem' }} />
                      <div style={{ color: '#bfbfbf' }}>Click to upload</div>
                      <div style={{ color: '#bfbfbf', fontSize: '0.8rem', marginTop: '0.5rem' }}>
                        PNG, JPG up to 10MB
                      </div>
                    </div>
                  </Upload>
                )}
              </div>

              <TextArea
                placeholder="Add a simple description... (e.g., 'Mom in her favorite dress')"
                value={slot.description}
                onChange={(e) => handleDescriptionChange(e.target.value, slot.id)}
                rows={3}
                maxLength={100}
                showCount
                style={{ fontSize: '0.9rem' }}
              />
            </Card>
          </Col>
        ))}

        {imageSlots.length < 3 && (
          <Col xs={24} md={8}>
            <Card 
              style={{ 
                height: '100%',
                cursor: 'pointer',
                border: '2px dashed #1890ff',
                backgroundColor: '#f6ffed'
              }}
              styles={{ 
                body: {
                  padding: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: '280px'
                }
              }}
              onClick={handleAddSlot}
              hoverable
            >
              <div style={{ textAlign: 'center', color: '#1890ff' }}>
                <PlusOutlined style={{ fontSize: '3rem', marginBottom: '1rem' }} />
                <div style={{ fontSize: '1.1rem', fontWeight: 500 }}>
                  Add Another Photo
                </div>
                <div style={{ fontSize: '0.9rem', opacity: 0.8, marginTop: '0.5rem' }}>
                  {3 - imageSlots.length} slots remaining
                </div>
              </div>
            </Card>
          </Col>
        )}
      </Row>

      <Space direction="vertical" size="middle" style={{ width: '100%' }}>
        <div style={{ 
          padding: '1rem', 
          backgroundColor: '#e6f7ff', 
          borderRadius: '8px',
          border: '1px solid #91d5ff'
        }}>
          <Paragraph style={{ margin: 0, color: '#0050b3', fontSize: '0.9rem' }}>
            💡 <strong>Tips:</strong> Use clear, well-lit photos showing the person's face. 
            Multiple photos help create better illustrations!
          </Paragraph>
        </div>

        <Button 
          type="primary"
          size="large"
          onClick={handleSubmit}
          disabled={!hasValidUploads}
          style={{ 
            minWidth: '250px',
            height: '50px',
            fontSize: '1.1rem',
            fontWeight: 500
          }}
        >
          Generate My Storybook! 🎨
        </Button>
      </Space>
    </div>
  );
};

export default CharacterSetupScreen;