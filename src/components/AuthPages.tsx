import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { SignIn, SignUp } from '@clerk/clerk-react';

const AuthLayout: React.FC<{ children: React.ReactNode; title: string }> = ({ children, title }) => {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
      <div className="w-full max-w-md">
        <div className="bg-white p-8 rounded-lg shadow-lg text-center">
          <div className="flex items-center justify-center gap-3 mb-8">
            <svg className="h-8 w-8 text-primary" fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
              <g clipPath="url(#clip0_6_330)">
                <path clipRule="evenodd" d="M24 0.757355L47.2426 24L24 47.2426L0.757355 24L24 0.757355ZM21 35.7574V12.2426L9.24264 24L21 35.7574Z" fill="currentColor" fillRule="evenodd"></path>
              </g>
              <defs>
                <clipPath id="clip0_6_330">
                  <rect fill="white" height="48" width="48"></rect>
                </clipPath>
              </defs>
            </svg>
            <h1 className="text-2xl font-bold text-primary">StoryTime AI</h1>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-8">
            {title}
          </h2>
          {children}
        </div>
      </div>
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
            <div className="flex justify-center">
              <SignIn 
                routing="path"
                path="/auth/sign-in"
                signUpUrl="/auth/sign-up"
                afterSignInUrl="/library"
                appearance={{
                  elements: {
                    formButtonPrimary: {
                      backgroundColor: '#ee7c2b',
                      '&:hover': {
                        backgroundColor: '#d66a1f'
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
            <div className="flex justify-center">
              <SignUp 
                routing="path"
                path="/auth/sign-up"
                signInUrl="/auth/sign-in"
                afterSignUpUrl="/library"
                appearance={{
                  elements: {
                    formButtonPrimary: {
                      backgroundColor: '#ee7c2b',
                      '&:hover': {
                        backgroundColor: '#d66a1f'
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