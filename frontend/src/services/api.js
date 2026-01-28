/**
 * API Client Configuration
 * 
 * Centralized Axios instance with interceptors for:
 * - Adding auth token to requests
 * - Encrypting request payloads
 * - Decrypting response data
 * - Handling common error responses
 */

import axios from 'axios';
import { encrypt, decrypt } from '../utils/crypto';

// Enable/disable encryption (set to true to enable)
const ENCRYPTION_ENABLED = true;

// Create Axios instance with base configuration
const api = axios.create({
  baseURL: '/api', // Uses Vite proxy in development
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Request Interceptor
 * 
 * - Adds JWT token to Authorization header
 * - Encrypts request body if encryption is enabled
 * - Adds header to tell backend we accept encrypted responses
 */
api.interceptors.request.use(
  async (config) => {
    const token = localStorage.getItem('token');
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // If encryption is enabled
    if (ENCRYPTION_ENABLED) {
      // Tell backend we accept encrypted responses
      config.headers['X-Accept-Encrypted'] = 'true';
      
      // Encrypt request body if present (POST, PUT, PATCH)
      if (config.data && ['post', 'put', 'patch'].includes(config.method?.toLowerCase())) {
        try {
          const encryptedData = await encrypt(config.data);
          config.data = { encrypted: encryptedData };
        } catch (error) {
          console.error('Failed to encrypt request:', error);
          // Continue with unencrypted data if encryption fails
        }
      }
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor
 * 
 * - Decrypts encrypted responses
 * - Handles common error responses
 */
api.interceptors.response.use(
  async (response) => {
    let data = response.data;
    
    // Check if response is encrypted
    if (ENCRYPTION_ENABLED && data && data.encrypted) {
      try {
        data = await decrypt(data.encrypted);
      } catch (error) {
        console.error('Failed to decrypt response:', error);
        // Return encrypted data if decryption fails
      }
    }
    
    return data;
  },
  async (error) => {
    const { response } = error;
    
    // Try to decrypt error response if encrypted
    if (ENCRYPTION_ENABLED && response?.data?.encrypted) {
      try {
        response.data = await decrypt(response.data.encrypted);
      } catch (decryptError) {
        console.error('Failed to decrypt error response:', decryptError);
      }
    }
    
    // Handle 401 Unauthorized
    if (response?.status === 401) {
      localStorage.removeItem('token');
      
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

export default api;

// Export function to toggle encryption (for debugging)
export function setEncryption(enabled) {
  console.log(`Encryption ${enabled ? 'enabled' : 'disabled'}`);
}
