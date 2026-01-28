/**
 * Property Service
 * 
 * Handles all property-related API calls.
 */

import api from './api';

export const propertyService = {
  /**
   * Get all properties the user has access to
   * 
   * @returns Promise with properties array
   */
  async getProperties() {
    return api.get('/properties');
  },
  
  /**
   * Get a single property by ID
   * 
   * @param id - Property ID
   * @returns Promise with property data
   */
  async getProperty(id) {
    return api.get(`/properties/${id}`);
  },
  
  /**
   * Create a new property
   * 
   * @param propertyData - Property data (name, address, description)
   * @returns Promise with created property
   */
  async createProperty(propertyData) {
    return api.post('/properties', propertyData);
  },
  
  /**
   * Update an existing property
   * 
   * @param id - Property ID
   * @param propertyData - Updated property data
   * @returns Promise with updated property
   */
  async updateProperty(id, propertyData) {
    return api.put(`/properties/${id}`, propertyData);
  },
  
  /**
   * Delete a property
   * 
   * @param id - Property ID
   * @returns Promise with deletion result
   */
  async deleteProperty(id) {
    return api.delete(`/properties/${id}`);
  },
  
  /**
   * Assign a manager to a property
   * 
   * @param propertyId - Property ID
   * @param managerData - Manager data { name, email, mobile, password? }
   * @returns Promise with assignment result
   */
  async assignManager(propertyId, managerData) {
    return api.post(`/properties/${propertyId}/assign-manager`, managerData);
  },
  
  /**
   * Remove a manager from a property
   * 
   * @param propertyId - Property ID
   * @param userId - User ID to remove
   * @returns Promise with removal result
   */
  async removeManager(propertyId, userId) {
    return api.delete(`/properties/${propertyId}/managers/${userId}`);
  },
};
