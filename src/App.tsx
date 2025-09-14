import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ClerkProvider, SignedIn, SignedOut, useAuth } from '@clerk/clerk-react';
import { ConfigProvider, Spin } from 'antd';

// Import components
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import StoryCreator from './components/StoryCreator';
import AuthPages from './components/AuthPages';
import StoryViewer from './components/StoryViewer';
import StoryEditor from './components/StoryEditor';

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!PUBLISHABLE_KEY) {
  throw new Error('Missing Publishable Key');
}

const antdTheme = {
  token: {
    colorPrimary: '#1890ff',
    colorBgContainer: '#ffffff',
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  },
};

function AppRoutes() {
  const { isLoaded } = useAuth();
  
  if (!isLoaded) {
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

  return (
    <Routes>
      <Route path="/" element={
        <SignedOut>
          <LandingPage />
        </SignedOut>
      } />
      
      <Route path="/auth/*" element={
        <SignedOut>
          <AuthPages />
        </SignedOut>
      } />
      
      <Route path="/dashboard" element={
        <SignedIn>
          <Dashboard />
        </SignedIn>
      } />
      
      <Route path="/create" element={
        <SignedIn>
          <StoryCreator />
        </SignedIn>
      } />
      
      <Route path="/story/:id" element={
        <SignedIn>
          <StoryViewer />
        </SignedIn>
      } />
      
      <Route path="/edit/:id" element={
        <SignedIn>
          <StoryEditor />
        </SignedIn>
      } />
      
      {/* Redirect authenticated users to dashboard */}
      <Route path="*" element={
        <SignedIn>
          <Navigate to="/dashboard" replace />
        </SignedIn>
      } />
    </Routes>
  );
}

function App() {
  return (
    <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
      <ConfigProvider theme={antdTheme}>
        <Router>
          <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
            <AppRoutes />
          </div>
        </Router>
      </ConfigProvider>
    </ClerkProvider>
  );
}

export default App;