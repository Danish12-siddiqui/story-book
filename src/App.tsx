import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Import components
import StoryCreator from './components/StoryCreator';
import StoryLibrary from './components/StoryLibrary';
import StoryReader from './components/StoryReader';



function AppRoutes() {

  return (
    <Routes>
      {/* Default route - simple test */}
      <Route path="/" element={
        <div className="min-h-screen bg-cream flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-primary mb-4">StorybookAI</h1>
            <p className="text-text-secondary mb-6">Welcome to your story creation platform</p>
            <div className="space-x-4">
              <button 
                onClick={() => window.location.href = '/library'}
                className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary-dark transition-colors"
              >
                View Library
              </button>
              <button 
                onClick={() => window.location.href = '/create'}
                className="border border-primary text-primary px-6 py-3 rounded-lg hover:bg-primary hover:text-white transition-colors"
              >
                Create Story
              </button>
            </div>
          </div>
        </div>
      } />
      
      <Route path="/library" element={<StoryLibrary />} />
      
      <Route path="/create" element={<StoryCreator />} />
      
      <Route path="/story/:storyId" element={<StoryReader />} />
      
      {/* Fallback */}
      <Route path="*" element={
        <div className="min-h-screen bg-cream flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-text-primary mb-4">Page Not Found</h1>
            <button 
              onClick={() => window.location.href = '/'}
              className="bg-primary text-white px-4 py-2 rounded-lg"
            >
              Go Home
            </button>
          </div>
        </div>
      } />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-100">
        <AppRoutes />
      </div>
    </Router>
  );
}

export default App;