/**
 * Property List Page
 * 
 * Displays all properties the user has access to.
 * Shows different actions based on user permissions.
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { propertyService } from '../services';
import { useAuth, PERMISSIONS, ROLES } from '../context/AuthContext';
import { CanView } from '../components';
import './PropertyListPage.css';

export function PropertyListPage() {
  const [properties, setProperties] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  const { user, can } = useAuth();
  
  // Fetch properties on mount
  useEffect(() => {
    async function fetchProperties() {
      try {
        const response = await propertyService.getProperties();
        setProperties(response.data.properties);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load properties');
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchProperties();
  }, []);
  
  /**
   * Get badge class based on role
   */
  const getRoleBadgeClass = (role) => {
    switch (role) {
      case 'OWNER':
        return 'badge badge-owner';
      case 'MANAGER':
        return 'badge badge-manager';
      default:
        return 'badge';
    }
  };
  
  if (isLoading) {
    return (
      <div className="container page">
        <div className="loading">
          <div className="spinner" />
        </div>
      </div>
    );
  }
  
  return (
    <div className="container page">
      {/* Page Header */}
      <div className="page-header flex justify-between items-center">
        <div>
          <h1 className="page-title">Properties</h1>
          <p className="page-subtitle">
            {user?.role === ROLES.SUPER_ADMIN 
              ? 'Viewing all properties (Super Admin)'
              : 'Properties you have access to'}
          </p>
        </div>
        
        {/* Only show Create button if user has permission */}
        <CanView permission={PERMISSIONS.PROPERTY_CREATE}>
          <Link to="/properties/create" className="btn btn-primary">
            + Create Property
          </Link>
        </CanView>
      </div>
      
      {/* Error Message */}
      {error && (
        <div className="alert alert-error" style={{ marginBottom: 'var(--space-lg)' }}>
          {error}
        </div>
      )}
      
      {/* Properties Grid */}
      {properties.length === 0 ? (
        <div className="empty-state card">
          <h3>No Properties Found</h3>
          <p style={{ marginTop: 'var(--space-sm)' }}>
            {can(PERMISSIONS.PROPERTY_CREATE) 
              ? "You haven't created any properties yet."
              : "You don't have access to any properties."}
          </p>
          <CanView permission={PERMISSIONS.PROPERTY_CREATE}>
            <Link 
              to="/properties/create" 
              className="btn btn-primary"
              style={{ marginTop: 'var(--space-lg)' }}
            >
              Create Your First Property
            </Link>
          </CanView>
        </div>
      ) : (
        <div className="property-grid">
          {properties.map((property, index) => (
            <div 
              key={property._id} 
              className={`property-card card fade-in stagger-${(index % 5) + 1}`}
            >
              <div className="property-card-header">
                <h3 className="property-card-title">{property.name}</h3>
                {/* Show user's role for this property */}
                {property.userRole && (
                  <span className={getRoleBadgeClass(property.userRole)}>
                    {property.userRole}
                  </span>
                )}
              </div>
              
              <p className="property-card-address">{property.address}</p>
              
              {property.description && (
                <p className="property-card-description">
                  {property.description}
                </p>
              )}
              
              <div className="property-card-footer">
                <span className="property-card-owner">
                  Owner: {property.owner?.name || 'Unknown'}
                </span>
                
                <Link 
                  to={`/properties/${property._id}`} 
                  className="btn btn-secondary btn-sm"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {/* Permission Info Panel (for learning purposes) */}
      <div className="permission-info card" style={{ marginTop: 'var(--space-xl)' }}>
        <h4>Your Permissions</h4>
        <div className="permission-list">
          {user?.permissions?.map((permission) => (
            <span key={permission} className="badge badge-permission">
              {permission}
            </span>
          ))}
        </div>
        <p className="permission-hint">
          These permissions determine what actions you can perform.
          {user?.role === ROLES.SUPER_ADMIN && (
            <strong> As Super Admin, you have all permissions.</strong>
          )}
        </p>
      </div>
    </div>
  );
}
