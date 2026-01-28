/**
 * Create Property Page
 * 
 * Form to create a new property.
 * Only accessible to users with property:create permission.
 */

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { propertyService } from '../services';
import './CreatePropertyPage.css';

export function CreatePropertyPage() {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    description: '',
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  /**
   * Handle form input changes
   */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  
  /**
   * Handle form submission
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    
    try {
      const response = await propertyService.createProperty(formData);
      
      if (response.success) {
        // Navigate to the new property's detail page
        navigate(`/properties/${response.data.property._id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create property');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <div className="container page">
      {/* Breadcrumb */}
      <Link to="/properties" className="back-link">
        ← Back to Properties
      </Link>
      
      {/* Page Header */}
      <div className="page-header">
        <h1 className="page-title">Create Property</h1>
        <p className="page-subtitle">Add a new property to your portfolio</p>
      </div>
      
      {/* Create Form */}
      <div className="create-form-container card fade-in">
        <form onSubmit={handleSubmit} className="create-form">
          {error && (
            <div className="alert alert-error">{error}</div>
          )}
          
          <div className="form-group">
            <label htmlFor="name" className="form-label">
              Property Name <span className="required">*</span>
            </label>
            <input
              id="name"
              name="name"
              type="text"
              className="form-input"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., Sunset Apartments"
              required
              autoFocus
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="address" className="form-label">
              Address <span className="required">*</span>
            </label>
            <input
              id="address"
              name="address"
              type="text"
              className="form-input"
              value={formData.address}
              onChange={handleChange}
              placeholder="e.g., 123 Main St, City, State 12345"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="description" className="form-label">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              className="form-input"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter a description of the property..."
              rows={4}
              style={{ resize: 'vertical' }}
            />
          </div>
          
          <div className="form-actions">
            <Link to="/properties" className="btn btn-secondary">
              Cancel
            </Link>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creating...' : 'Create Property'}
            </button>
          </div>
        </form>
        
        {/* Info Box */}
        <div className="create-info">
          <h4>What happens next?</h4>
          <ul>
            <li>You will be assigned as the <strong>Owner</strong> of this property</li>
            <li>As owner, you can assign managers to help manage the property</li>
            <li>Only you (or Super Admins) can delete this property</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
