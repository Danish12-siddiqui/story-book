import React, { useState } from 'react';
import { Form, Input, Button, message } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const SignUp: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const onFinish = async (values: { 
    email: string; 
    password: string; 
    firstName: string; 
    lastName: string;
  }) => {
    setLoading(true);
    try {
      await signUp(values.email, values.password, values.firstName, values.lastName);
      message.success('Account created successfully!');
      navigate('/dashboard');
    } catch (error) {
      message.error('Sign up failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form
      name="signup"
      onFinish={onFinish}
      autoComplete="off"
      layout="vertical"
    >
      <Form.Item
        name="firstName"
        rules={[{ required: true, message: 'Please input your first name!' }]}
      >
        <Input
          prefix={<UserOutlined />}
          placeholder="First Name"
          size="large"
        />
      </Form.Item>

      <Form.Item
        name="lastName"
        rules={[{ required: true, message: 'Please input your last name!' }]}
      >
        <Input
          prefix={<UserOutlined />}
          placeholder="Last Name"
          size="large"
        />
      </Form.Item>

      <Form.Item
        name="email"
        rules={[
          { required: true, message: 'Please input your email!' },
          { type: 'email', message: 'Please enter a valid email!' }
        ]}
      >
        <Input
          prefix={<MailOutlined />}
          placeholder="Email"
          size="large"
        />
      </Form.Item>

      <Form.Item
        name="password"
        rules={[
          { required: true, message: 'Please input your password!' },
          { min: 6, message: 'Password must be at least 6 characters!' }
        ]}
      >
        <Input.Password
          prefix={<LockOutlined />}
          placeholder="Password"
          size="large"
        />
      </Form.Item>

      <Form.Item>
        <Button
          type="primary"
          htmlType="submit"
          loading={loading}
          size="large"
          style={{ width: '100%' }}
        >
          Create Account
        </Button>
      </Form.Item>

      <div style={{ textAlign: 'center', color: '#666' }}>
        <p style={{ fontSize: '0.9rem', margin: '1rem 0' }}>
          Demo mode: Any details will create a demo account
        </p>
      </div>
    </Form>
  );
};

export default SignUp;