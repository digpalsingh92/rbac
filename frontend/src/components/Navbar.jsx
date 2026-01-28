/**
 * Navigation Bar Component
 * 
 * Displays the main navigation with user info and auth actions.
 * Shows different elements based on authentication state and role.
 */

import { Link, useNavigate } from 'react-router-dom';
import { useAuth, PERMISSIONS, ROLES } from '../context/AuthContext';
import { CanView } from './ProtectedRoute';
import './Navbar.css';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  
  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  
  /**
   * Get badge class based on role
   */
  const getRoleBadgeClass = (role) => {
    switch (role) {
      case ROLES.SUPER_ADMIN:
        return 'badge badge-super-admin';
      case ROLES.OWNER:
        return 'badge badge-owner';
      case ROLES.MANAGER:
        return 'badge badge-manager';
      default:
        return 'badge';
    }
  };
  
  return (
    <nav className="navbar">
      <div className="navbar-container container">
        {/* Logo / Brand */}
        <Link to="/" className="navbar-brand">
          <span className="navbar-logo">⚡</span>
          <span className="navbar-title">RBAC Demo</span>
        </Link>
        
        {/* Navigation Links */}
        {isAuthenticated && (
          <div className="navbar-links">
            <Link to="/properties" className="navbar-link">
              Properties
            </Link>
            
            {/* Only show Create link if user has permission */}
            <CanView permission={PERMISSIONS.PROPERTY_CREATE}>
              <Link to="/properties/create" className="navbar-link">
                Create Property
              </Link>
            </CanView>
          </div>
        )}
        
        {/* User Info / Auth */}
        <div className="navbar-actions">
          {isAuthenticated ? (
            <>
              <div className="navbar-user">
                <span className="navbar-user-name">{user?.name}</span>
                <span className={getRoleBadgeClass(user?.role)}>
                  {user?.role?.replace('_', ' ')}
                </span>
              </div>
              <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
