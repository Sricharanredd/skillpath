import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Login from './pages/Login';
import Signup from './pages/Signup';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import RoadmapList from './pages/RoadmapList';

// New Architecture Pages
import RoadmapDetail from './pages/RoadmapDetail';
import ModuleDetail from './pages/ModuleDetail';
import TopicLearning from './pages/TopicLearning';

// Admin Pages
import ManageRoadmaps from './pages/admin/ManageRoadmaps';
import ManageProblems from './pages/admin/ManageProblems';
import AdminModuleDetail from './pages/admin/ModuleDetail'; // Conflict with user ModuleDetail, rename import
import TopicBuilder from './pages/admin/TopicBuilder';

const PrivateRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  return children;
};

import { useLocation } from 'react-router-dom';

// Debug component
const LocationLogger = () => {
  const location = useLocation();
  React.useEffect(() => {
    console.log('Route changed to:', location.pathname);
  }, [location]);
  return null;
};

const App = () => {
  return (
    <Router>
      <LocationLogger />
      <AuthProvider>
        <ThemeProvider>
          <div>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              
              {/* User Routes */}
              <Route path="/" element={
                 <PrivateRoute>
                   <UserDashboard />
                 </PrivateRoute>
              } />
              
              <Route path="/roadmaps" element={
                <PrivateRoute>
                  <RoadmapList />
                </PrivateRoute>
              } />

              {/* New Structure Routes */}
              {/* New Structure Routes - Specific routes first */}
              <Route path="/roadmaps/:roadmapId/modules/:moduleId/topics/:topicId" element={
                 <PrivateRoute>
                   <TopicLearning /> 
                 </PrivateRoute>
              } />
              
              <Route path="/topics/:topicId" element={
                 <PrivateRoute>
                   <TopicLearning /> 
                 </PrivateRoute>
              } />

              <Route path="/roadmaps/:slug" element={
                 <PrivateRoute>
                   <RoadmapDetail /> 
                 </PrivateRoute>
              } />
              
              <Route path="/modules/:moduleId" element={
                 <PrivateRoute>
                   <ModuleDetail /> 
                 </PrivateRoute>
              } />

              {/* Admin Routes */}
              <Route path="/admin" element={
                <PrivateRoute role="admin">
                  <AdminDashboard />
                </PrivateRoute>
              } />
              
              {/* Admin: Manage Roadmaps */}
              <Route path="/admin/roadmaps" element={
                <PrivateRoute role="admin">
                  <ManageRoadmaps />
                </PrivateRoute>
              } />
              
              {/* Admin: Manage Problems */}
              <Route path="/admin/problems" element={
                <PrivateRoute role="admin">
                  <ManageProblems />
                </PrivateRoute>
              } />
              
              {/* Admin: Module Detail (Lists topics) */}
              <Route path="/admin/modules/:moduleId" element={
                <PrivateRoute role="admin">
                  <AdminModuleDetail />
                </PrivateRoute>
              } />
              
              {/* Admin: Topic Builder */}
              {/* Updated URL to use topicId for content builder */}
              <Route path="/admin/topics/:topicId/builder" element={
                <PrivateRoute role="admin">
                  <TopicBuilder />
                </PrivateRoute>
              } />
               
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </div>
        </ThemeProvider>
      </AuthProvider>
    </Router>
  );
};

export default App;
