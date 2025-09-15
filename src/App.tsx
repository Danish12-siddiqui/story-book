import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ClerkProvider, SignedIn, SignedOut, useAuth } from '@clerk/clerk-react';

// Import components
import StoryCreator from './components/StoryCreator';
import StoryLibrary from './components/StoryLibrary';
import StoryReader from './components/StoryReader';

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!PUBLISHABLE_KEY) {
  throw new Error('Missing Publishable Key');
}


function AppRoutes() {
  const { isLoaded } = useAuth();
  
  if (!isLoaded) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={
        <StoryCreator />
      } />
      
      <Route path="/auth/*" element={
        <SignedOut>
          <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="text-center">
              <h1 className="text-4xl font-bold text-blue-500 mb-4">StorybookAI</h1>
              <p className="text-gray-600">Auth pages will be built here</p>
            </div>
          </div>
        </SignedOut>
      } />
      
      <Route path="/dashboard" element={
        <SignedIn>
          <StoryLibrary />
        </SignedIn>
      } />
      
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
      
      <Route path="/story/:storyId" element={
        <SignedIn>
          <StoryReader />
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
      <Router>
        <div className="min-h-screen bg-gray-100">
          <AppRoutes />
        </div>
      </Router>
    </ClerkProvider>
  );
}

export default App;