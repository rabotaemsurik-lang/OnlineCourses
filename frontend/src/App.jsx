import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import CourseList from './pages/CourseList';
import TopicDetail from './pages/TopicDetail';
import News from './pages/News';
import AuthPage from './pages/AuthPage';
import Admin from './pages/Admin';
import Sidebar from './components/Sidebar';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-8 text-center text-main">Завантаження...</div>;
  if (!user) return <Navigate to="/auth" />;
  
  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content animate-fade-in">
        {children}
      </div>
    </div>
  );
};

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-8 text-center text-main">Завантаження...</div>;
  if (!user || user.role !== 'admin') return <Navigate to="/dashboard" />;
  
  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content animate-fade-in">
        {children}
      </div>
    </div>
  );
};

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to="/dashboard" /> : <LandingPage />} />
      <Route path="/auth" element={user ? <Navigate to="/dashboard" /> : <AuthPage />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/news" element={<ProtectedRoute><News /></ProtectedRoute>} />
      <Route path="/courses" element={<ProtectedRoute><CourseList /></ProtectedRoute>} />
      <Route path="/topic/:id" element={<ProtectedRoute><TopicDetail /></ProtectedRoute>} />
      <Route path="/admin" element={<AdminRoute><Admin /></AdminRoute>} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;