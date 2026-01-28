/**
 * Protected Route Component
 * 
 * Wraps routes that require authentication.
 * Optionally checks for specific permissions or roles.
 * 
 * Props:
 * - children: The component to render if authorized
 * - requiredPermission: Optional permission required to access
 * - requiredRoles: Optional array of roles that can access
 * 
 * If user is not authorized, redirects to login or shows access denied.
 */

import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ 
  children, 
  requiredPermission = null,
  requiredRoles = null 
}) {
  const { isAuthenticated, isLoading, can, hasRole } = useAuth();
  const location = useLocation();
  
  // Show loading while checking auth
  if (isLoading) {
    return (
      <div className="loading">
        <div className="spinner" />
      </div>
    );
  }
  
  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  
  // Check permission if required
  if (requiredPermission && !can(requiredPermission)) {
    return (
      <div className="container page">
        <div className="card">
          <h2>Access Denied</h2>
          <p style={{ marginTop: '1rem' }}>
            You don't have the required permission: <code>{requiredPermission}</code>
          </p>
        </div>
      </div>
    );
  }
  
  // Check role if required
  if (requiredRoles && !hasRole(requiredRoles)) {
    return (
      <div className="container page">
        <div className="card">
          <h2>Access Denied</h2>
          <p style={{ marginTop: '1rem' }}>
            This page requires one of these roles: {requiredRoles.join(', ')}
          </p>
        </div>
      </div>
    );
  }
  
  // User is authorized, render children
  return children;
}

/**
 * CanView Component
 * 
 * Conditionally renders children based on permission.
 * Useful for hiding UI elements the user can't access.
 * 
 * Props:
 * - permission: The permission to check
 * - fallback: Optional component to render if not authorized
 * - children: Content to render if authorized
 * 
 * Example:
 * <CanView permission={PERMISSIONS.PROPERTY_CREATE}>
 *   <button>Create Property</button>
 * </CanView>
 */
export function CanView({ permission, fallback = null, children }) {
  const { can } = useAuth();
  
  if (!can(permission)) {
    return fallback;
  }
  
  return children;
}

/**
 * RoleView Component
 * 
 * Conditionally renders children based on role.
 * 
 * Props:
 * - roles: Single role or array of roles
 * - fallback: Optional component to render if not authorized
 * - children: Content to render if authorized
 */
export function RoleView({ roles, fallback = null, children }) {
  const { hasRole } = useAuth();
  
  if (!hasRole(roles)) {
    return fallback;
  }
  
  return children;
}
