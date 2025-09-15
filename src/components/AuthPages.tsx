import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { SignIn, SignUp } from '@clerk/clerk-react';
import { Row, Col, Typography } from 'antd';

const { Title } = Typography;

const AuthLayout: React.FC<{ children: React.ReactNode; title: string }> = ({ children, title }) => {
  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#f0f2f5',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem'
    }}>
      <Row justify="center" style={{ width: '100%' }}>
        <Col xs={24} sm={20} md={16} lg={12} xl={8}>
          <div style={{ 
            backgroundColor: 'white',
            padding: '2rem',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            textAlign: 'center'
          }}>
            <Title level={2} style={{ color: '#1890ff', marginBottom: '2rem' }}>
              StorybookAI
            </Title>
            <Title level={3} style={{ marginBottom: '2rem' }}>
              {title}
            </Title>
            {children}
          </div>
        </Col>
      </Row>
    </div>
  );
};

const AuthPages: React.FC = () => {
  return (
    <Routes>
      <Route 
        path="/sign-in/*" 
        element={
          <AuthLayout title="Welcome Back">
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <SignIn 
                routing="path"
                path="/auth/sign-in"
                signUpUrl="/auth/sign-up"
                afterSignInUrl="/dashboard"
                appearance={{
                  elements: {
                    formButtonPrimary: {
                      backgroundColor: '#1890ff',
                      '&:hover': {
                        backgroundColor: '#40a9ff'
                      }
                    },
                    rootBox: {
                      margin: '0 auto'
                    }
                  }
                }}
              />
            </div>
          </AuthLayout>
        } 
      />
      <Route 
        path="/sign-up/*" 
        element={
          <AuthLayout title="Create Your Account">
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <SignUp 
                routing="path"
                path="/auth/sign-up"
                signInUrl="/auth/sign-in"
                afterSignUpUrl="/dashboard"
                appearance={{
                  elements: {
                    formButtonPrimary: {
                      backgroundColor: '#1890ff',
                      '&:hover': {
                        backgroundColor: '#40a9ff'
                      }
                    },
                    rootBox: {
                      margin: '0 auto'
                    }
                  }
                }}
              />
            </div>
          </AuthLayout>
        } 
      />
    </Routes>
  );
};

export default AuthPages;