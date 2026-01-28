/**
 * Property Detail Page
 * 
 * Shows detailed information about a property.
 * Displays different actions based on user permissions and ownership.
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { propertyService } from '../services';
import { useAuth, PERMISSIONS, ROLES } from '../context/AuthContext';
import { CanView } from '../components';
import './PropertyDetailPage.css';

export function PropertyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, can, hasRole } = useAuth();
  
  const [property, setProperty] = useState(null);
  const [assignedUsers, setAssignedUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Editing state
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', address: '', description: '' });
  const [isSaving, setIsSaving] = useState(false);
  
  // Manager assignment state
  const [showAssignForm, setShowAssignForm] = useState(false);
  const [managerForm, setManagerForm] = useState({ name: '', email: '', mobile: '', password: '' });
  const [isAssigning, setIsAssigning] = useState(false);
  const [assignSuccess, setAssignSuccess] = useState('');
  
  // Fetch property details
  useEffect(() => {
    async function fetchProperty() {
      try {
        const response = await propertyService.getProperty(id);
        setProperty(response.data.property);
        setAssignedUsers(response.data.assignedUsers);
        setEditForm({
          name: response.data.property.name,
          address: response.data.property.address,
          description: response.data.property.description || '',
        });
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load property');
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchProperty();
  }, [id]);
  
  /**
   * Check if current user is the owner of this property
   */
  const isOwner = () => {
    if (hasRole(ROLES.SUPER_ADMIN)) return true;
    return property?.owner?._id === user?.id;
  };
  
  /**
   * Handle property deletion
   */
  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this property?')) {
      return;
    }
    
    setIsDeleting(true);
    setActionError('');
    
    try {
      await propertyService.deleteProperty(id);
      navigate('/properties', { replace: true });
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to delete property');
      setIsDeleting(false);
    }
  };
  
  /**
   * Handle property update
   */
  const handleSave = async () => {
    setIsSaving(true);
    setActionError('');
    
    try {
      const response = await propertyService.updateProperty(id, editForm);
      setProperty(response.data.property);
      setIsEditing(false);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to update property');
    } finally {
      setIsSaving(false);
    }
  };
  
  /**
   * Handle manager assignment
   */
  const handleAssignManager = async (e) => {
    e.preventDefault();
    setIsAssigning(true);
    setActionError('');
    setAssignSuccess('');
    
    try {
      const response = await propertyService.assignManager(id, managerForm);
      
      // Add the new manager to the list
      setAssignedUsers([...assignedUsers, {
        user: response.data.assignment.user,
        propertyRole: response.data.assignment.propertyRole,
      }]);
      
      // Show success message
      setAssignSuccess(response.message);
      
      // Reset form
      setManagerForm({ name: '', email: '', mobile: '', password: '' });
      setShowAssignForm(false);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to assign manager');
    } finally {
      setIsAssigning(false);
    }
  };
  
  /**
   * Handle manager removal
   */
  const handleRemoveManager = async (userId) => {
    if (!window.confirm('Are you sure you want to remove this manager?')) {
      return;
    }
    
    try {
      await propertyService.removeManager(id, userId);
      setAssignedUsers(assignedUsers.filter(au => au.user._id !== userId));
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to remove manager');
    }
  };
  
  /**
   * Get badge class based on role
   */
  const getRoleBadgeClass = (role) => {
    switch (role) {
      case ROLES.SUPER_ADMIN:
        return 'badge badge-super-admin';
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
  
  if (error) {
    return (
      <div className="container page">
        <div className="alert alert-error">{error}</div>
        <Link to="/properties" className="btn btn-secondary" style={{ marginTop: 'var(--space-md)' }}>
          ← Back to Properties
        </Link>
      </div>
    );
  }
  
  return (
    <div className="container page">
      {/* Breadcrumb */}
      <Link to="/properties" className="back-link">
        ← Back to Properties
      </Link>
      
      {/* Property Header */}
      <div className="property-detail-header fade-in">
        <div className="property-detail-title-row">
          {isEditing ? (
            <input
              type="text"
              className="form-input property-edit-input"
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              placeholder="Property name"
            />
          ) : (
            <h1 className="property-detail-title">{property.name}</h1>
          )}
          
          <div className="property-detail-actions">
            {/* Edit/Save buttons */}
            <CanView permission={PERMISSIONS.PROPERTY_UPDATE}>
              {isEditing ? (
                <>
                  <button 
                    className="btn btn-primary btn-sm"
                    onClick={handleSave}
                    disabled={isSaving}
                  >
                    {isSaving ? 'Saving...' : 'Save'}
                  </button>
                  <button 
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setIsEditing(false);
                      setEditForm({
                        name: property.name,
                        address: property.address,
                        description: property.description || '',
                      });
                    }}
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button 
                  className="btn btn-secondary btn-sm"
                  onClick={() => setIsEditing(true)}
                >
                  Edit
                </button>
              )}
            </CanView>
            
            {/* Delete button - only for owners */}
            <CanView permission={PERMISSIONS.PROPERTY_DELETE}>
              {isOwner() && (
                <button 
                  className="btn btn-danger btn-sm"
                  onClick={handleDelete}
                  disabled={isDeleting}
                >
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </button>
              )}
            </CanView>
          </div>
        </div>
        
        {isEditing ? (
          <input
            type="text"
            className="form-input"
            value={editForm.address}
            onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
            placeholder="Property address"
            style={{ marginTop: 'var(--space-sm)' }}
          />
        ) : (
          <p className="property-detail-address">{property.address}</p>
        )}
      </div>
      
      {/* Action Error */}
      {actionError && (
        <div className="alert alert-error" style={{ marginBottom: 'var(--space-lg)' }}>
          {actionError}
        </div>
      )}
      
      {/* Property Details */}
      <div className="property-detail-grid">
        {/* Main Info */}
        <div className="card fade-in stagger-1">
          <h3 className="card-title">Details</h3>
          
          {isEditing ? (
            <div className="form-group" style={{ marginTop: 'var(--space-md)' }}>
              <label className="form-label">Description</label>
              <textarea
                className="form-input"
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                placeholder="Property description"
                rows={4}
                style={{ resize: 'vertical' }}
              />
            </div>
          ) : (
            <p className="property-detail-description">
              {property.description || 'No description provided.'}
            </p>
          )}
          
          <div className="property-detail-meta">
            <div className="meta-item">
              <span className="meta-label">Owner</span>
              <span className="meta-value">{property.owner?.name}</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Owner Email</span>
              <span className="meta-value">{property.owner?.email}</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Created</span>
              <span className="meta-value">
                {new Date(property.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
        
        {/* Assigned Users & Managers */}
        <div className="card fade-in stagger-2">
          <div className="card-header">
            <h3 className="card-title">Assigned Managers</h3>
            {isOwner() && (
              <button 
                className="btn btn-primary btn-sm"
                onClick={() => setShowAssignForm(!showAssignForm)}
              >
                {showAssignForm ? 'Cancel' : '+ Add Manager'}
              </button>
            )}
          </div>
          
          {/* Success Message */}
          {assignSuccess && (
            <div className="alert alert-success" style={{ marginBottom: 'var(--space-md)' }}>
              {assignSuccess}
            </div>
          )}
          
          {/* Assign Manager Form */}
          {showAssignForm && isOwner() && (
            <form onSubmit={handleAssignManager} className="assign-manager-form">
              <div className="form-group">
                <label className="form-label">Name *</label>
                <input
                  type="text"
                  className="form-input"
                  value={managerForm.name}
                  onChange={(e) => setManagerForm({ ...managerForm, name: e.target.value })}
                  placeholder="Manager's full name"
                  required
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Email *</label>
                <input
                  type="email"
                  className="form-input"
                  value={managerForm.email}
                  onChange={(e) => setManagerForm({ ...managerForm, email: e.target.value })}
                  placeholder="manager@example.com"
                  required
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Mobile Number</label>
                <input
                  type="tel"
                  className="form-input"
                  value={managerForm.mobile}
                  onChange={(e) => setManagerForm({ ...managerForm, mobile: e.target.value })}
                  placeholder="+1 234 567 8900"
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Password (optional)</label>
                <input
                  type="password"
                  className="form-input"
                  value={managerForm.password}
                  onChange={(e) => setManagerForm({ ...managerForm, password: e.target.value })}
                  placeholder="Leave empty for default: manager123"
                />
              </div>
              
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={isAssigning}
                style={{ marginTop: 'var(--space-sm)' }}
              >
                {isAssigning ? 'Assigning...' : 'Assign Manager'}
              </button>
            </form>
          )}
          
          {/* Managers List */}
          {assignedUsers.filter(au => au.propertyRole === 'MANAGER').length === 0 ? (
            <p className="empty-state" style={{ padding: 'var(--space-md)' }}>
              No managers assigned yet.
            </p>
          ) : (
            <ul className="assigned-users-list">
              {assignedUsers
                .filter(au => au.propertyRole === 'MANAGER')
                .map(({ user: assignedUser, propertyRole }) => (
                <li key={assignedUser._id} className="assigned-user-item">
                  <div className="assigned-user-info">
                    <span className="assigned-user-name">{assignedUser.name}</span>
                    <span className="assigned-user-email">{assignedUser.email}</span>
                    {assignedUser.mobile && (
                      <span className="assigned-user-mobile">📱 {assignedUser.mobile}</span>
                    )}
                  </div>
                  <div className="assigned-user-actions">
                    <span className={getRoleBadgeClass(propertyRole)}>
                      {propertyRole}
                    </span>
                    {isOwner() && (
                      <button 
                        className="btn btn-danger btn-sm"
                        onClick={() => handleRemoveManager(assignedUser._id)}
                        style={{ marginLeft: 'var(--space-sm)' }}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
          
          {/* Property Owner Info */}
          {assignedUsers.filter(au => au.propertyRole === 'OWNER').length > 0 && (
            <div className="owner-section">
              <h4 style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginBottom: 'var(--space-sm)' }}>
                Property Owner
              </h4>
              {assignedUsers
                .filter(au => au.propertyRole === 'OWNER')
                .map(({ user: ownerUser, propertyRole }) => (
                <div key={ownerUser._id} className="owner-info">
                  <span className="assigned-user-name">{ownerUser.name}</span>
                  <span className="assigned-user-email">{ownerUser.email}</span>
                  <span className={getRoleBadgeClass(propertyRole)}>{propertyRole}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      {/* Access Info (for learning) */}
      <div className="card access-info fade-in stagger-3" style={{ marginTop: 'var(--space-lg)' }}>
        <h4>Access Control Info</h4>
        <div className="access-info-grid">
          <div className="access-info-item">
            <span className="access-info-label">Your Role</span>
            <span className={getRoleBadgeClass(user?.role)}>{user?.role}</span>
          </div>
          <div className="access-info-item">
            <span className="access-info-label">Can Edit</span>
            <span className={`access-status ${can(PERMISSIONS.PROPERTY_UPDATE) ? 'yes' : 'no'}`}>
              {can(PERMISSIONS.PROPERTY_UPDATE) ? '✓ Yes' : '✗ No'}
            </span>
          </div>
          <div className="access-info-item">
            <span className="access-info-label">Can Delete</span>
            <span className={`access-status ${can(PERMISSIONS.PROPERTY_DELETE) && isOwner() ? 'yes' : 'no'}`}>
              {can(PERMISSIONS.PROPERTY_DELETE) && isOwner() ? '✓ Yes' : '✗ No'}
            </span>
          </div>
          <div className="access-info-item">
            <span className="access-info-label">Is Owner</span>
            <span className={`access-status ${isOwner() ? 'yes' : 'no'}`}>
              {isOwner() ? '✓ Yes' : '✗ No'}
            </span>
          </div>
        </div>
        <p className="access-info-hint">
          Delete requires both <code>property:delete</code> permission AND ownership of the property.
        </p>
      </div>
    </div>
  );
}
