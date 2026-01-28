/**
 * Authentication Service
 * 
 * Handles all authentication-related API calls.
 */

import api from './api';

export const authService = {
  /**
   * Login with email and password
   * 
   * @param email - User's email
   * @param password - User's password
   * @returns Promise with login response
   */
  async login(email, password) {
    return api.post('/auth/login', { email, password });
  },
  
  /**
   * Register a new user
   * 
   * @param userData - User registration data
   * @returns Promise with registration response
   */
  async register(userData) {
    return api.post('/auth/register', userData);
  },
  
  /**
   * Get current user info
   * 
   * Validates the stored token and returns user data.
   * 
   * @returns Promise with user data
   */
  async getCurrentUser() {
    return api.get('/auth/me');
  },
};
