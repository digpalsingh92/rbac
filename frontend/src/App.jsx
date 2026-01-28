/**
 * Main Application Component
 * 
 * Sets up routing and layout for the application.
 * Uses ProtectedRoute to guard authenticated routes.
 */

import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth, PERMISSIONS } from './context/AuthContext';
import { Navbar, ProtectedRoute } from './components';
import { 
  LoginPage, 
  PropertyListPage, 
  PropertyDetailPage, 
  CreatePropertyPage 
} from './pages';

function App() {
  const { isAuthenticated, isLoading } = useAuth();
  
  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="loading" style={{ height: '100vh' }}>
        <div className="spinner" />
      </div>
    );
  }
  
  return (
    <div className="app">
      {/* Navigation - only show when authenticated */}
      {isAuthenticated && <Navbar />}
      
      {/* Routes */}
      <Routes>
        {/* Public Routes */}
        <Route 
          path="/login" 
          element={
            isAuthenticated 
              ? <Navigate to="/properties" replace /> 
              : <LoginPage />
          } 
        />
        
        {/* Protected Routes */}
        <Route 
          path="/properties" 
          element={
            <ProtectedRoute>
              <PropertyListPage />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/properties/create" 
          element={
            <ProtectedRoute requiredPermission={PERMISSIONS.PROPERTY_CREATE}>
              <CreatePropertyPage />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/properties/:id" 
          element={
            <ProtectedRoute requiredPermission={PERMISSIONS.PROPERTY_VIEW}>
              <PropertyDetailPage />
            </ProtectedRoute>
          } 
        />
        
        {/* Default redirect */}
        <Route 
          path="/" 
          element={<Navigate to="/properties" replace />} 
        />
        
        {/* 404 */}
        <Route 
          path="*" 
          element={
            <div className="container page">
              <div className="card" style={{ textAlign: 'center' }}>
                <h2>404 - Page Not Found</h2>
                <p style={{ marginTop: 'var(--space-md)', color: 'var(--color-text-muted)' }}>
                  The page you're looking for doesn't exist.
                </p>
              </div>
            </div>
          } 
        />
      </Routes>
    </div>
  );
}

export default App;
