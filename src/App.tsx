import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ClerkProvider, SignedIn, SignedOut, useAuth } from '@clerk/clerk-react';

// Import components
import StoryCreator from './components/StoryCreator';
import StoryLibrary from './components/StoryLibrary';
import StoryReader from './components/StoryReader';
import StoryReaderPDF from './components/StoryReaderPDF';
import LandingPage from './components/LandingPage';
import AuthPages from './components/AuthPages';
import CreditsScreen from './components/CreditsScreen';



const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!PUBLISHABLE_KEY) {
  throw new Error('Missing Publishable Key');
}

function AppRoutes() {
  const { isLoaded } = useAuth();
  
  if (!isLoaded) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Landing page for unauthenticated users */}
      <Route path="/" element={
        <>
          <SignedOut>
            <LandingPage />
          </SignedOut>
          <SignedIn>
            <Navigate to="/library" replace />
          </SignedIn>
        </>
      } />
      
      {/* Authentication routes */}
      <Route path="/auth/*" element={
        <SignedOut>
          <AuthPages />
        </SignedOut>
      } />
      
      {/* Protected routes - require authentication */}
      <Route path="/library" element={
        <SignedIn>
          <StoryLibrary />
        </SignedIn>
      } />
      
      <Route path="/create" element={
        <SignedIn>
          <StoryCreator />
        </SignedIn>
      } />
      
      <Route path="/credits" element={
        <SignedIn>
          <CreditsScreen />
        </SignedIn>
      } />
      
      <Route path="/story/:storyId" element={
        <SignedIn>
          <StoryReader />
        </SignedIn>
      } />
      
      {/* PDF-specific route for Puppeteer to capture */}
      <Route path="/story/:storyId/pdf" element={
        <SignedIn>
          <StoryReaderPDF />
        </SignedIn>
      } />
      
      {/* Redirect unauthenticated users to landing page */}
      <Route path="/library" element={
        <SignedOut>
          <Navigate to="/" replace />
        </SignedOut>
      } />
      
      <Route path="/create" element={
        <SignedOut>
          <Navigate to="/" replace />
        </SignedOut>
      } />
      
      <Route path="/credits" element={
        <SignedOut>
          <Navigate to="/" replace />
        </SignedOut>
      } />
      
      <Route path="/story/:storyId" element={
        <SignedOut>
          <Navigate to="/" replace />
        </SignedOut>
      } />
      
      {/* Fallback routes */}
      <Route path="*" element={
        <SignedIn>
          <Navigate to="/library" replace />
        </SignedIn>
      } />
      
      <Route path="*" element={
        <SignedOut>
          <Navigate to="/" replace />
        </SignedOut>
      } />
    </Routes>
  );
}

function App() {
  return (
    <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
      <Router>
        <div className="min-h-screen bg-gray-100">
          <AppRoutes />
        </div>
      </Router>
    </ClerkProvider>
  );
}

export default App;