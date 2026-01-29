import api from './api';

export const propertyService = {
  async getProperties() {
    return api.get('/properties');
  },
  
  async getProperty(id) {
    return api.get(`/properties/${id}`);
  },
  
  async createProperty(propertyData) {
    return api.post('/properties', propertyData);
  },
  
  async updateProperty(id, propertyData) {
    return api.put(`/properties/${id}`, propertyData);
  },
  
  async deleteProperty(id) {
    return api.delete(`/properties/${id}`);
  },
  
  async assignManager(propertyId, managerData) {
    return api.post(`/properties/${propertyId}/assign-manager`, managerData);
  },
  
  async removeManager(propertyId, userId) {
    return api.delete(`/properties/${propertyId}/managers/${userId}`);
  },
};
