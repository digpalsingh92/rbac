/**
 * Authentication Context
 * 
 * Provides authentication state and helper functions throughout the app.
 * 
 * State includes:
 * - user: Current user object (or null if not logged in)
 * - isAuthenticated: Boolean for quick auth checks
 * - isLoading: Boolean for initial auth check
 * 
 * Helper functions:
 * - login: Authenticate user with credentials
 * - logout: Clear authentication state
 * - can: Check if user has a specific permission
 * - hasRole: Check if user has a specific role
 */

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';

// Create the context
const AuthContext = createContext(null);

/**
 * Permission Constants (mirrored from backend)
 * 
 * These should match the backend permission constants.
 * In a larger app, you might fetch these from the server.
 */
export const PERMISSIONS = {
  PROPERTY_CREATE: 'property:create',
  PROPERTY_VIEW: 'property:view',
  PROPERTY_UPDATE: 'property:update',
  PROPERTY_DELETE: 'property:delete',
  TENANT_CREATE: 'tenant:create',
  TENANT_UPDATE: 'tenant:update',
  RENT_VIEW: 'rent:view',
  RENT_COLLECT: 'rent:collect',
};

export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  OWNER: 'OWNER',
  MANAGER: 'MANAGER',
};

/**
 * Auth Provider Component
 * 
 * Wraps the app and provides auth state and functions to all children.
 */
export function AuthProvider({ children }) {
  // Auth state
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  /**
   * Check if user has a specific permission
   * 
   * Permissions are determined by the backend based on user's role.
   * Super Admin does NOT have all permissions - they manage but don't create.
   * 
   * @param permission - The permission to check
   * @returns boolean
   */
  const can = useCallback((permission) => {
    if (!user) return false;
    
    // Check if permission is in user's permissions array (from backend)
    // Note: Super Admin permissions are also checked here - they don't bypass
    return user.permissions?.includes(permission) ?? false;
  }, [user]);
  
  /**
   * Check if user has a specific role
   * 
   * @param roles - Single role or array of roles
   * @returns boolean
   */
  const hasRole = useCallback((roles) => {
    if (!user) return false;
    
    const roleArray = Array.isArray(roles) ? roles : [roles];
    return roleArray.includes(user.role);
  }, [user]);
  
  /**
   * Check if user is Super Admin
   */
  const isSuperAdmin = useCallback(() => {
    return user?.role === ROLES.SUPER_ADMIN;
  }, [user]);
  
  /**
   * Login function
   * 
   * @param email - User email
   * @param password - User password
   * @returns Promise with login result
   */
  const login = useCallback(async (email, password) => {
    try {
      const response = await authService.login(email, password);
      
      if (response.success) {
        // Store token and user data
        localStorage.setItem('token', response.data.token);
        setUser(response.data.user);
        return { success: true };
      }
      
      return { success: false, message: response.message };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Login failed' 
      };
    }
  }, []);
  
  /**
   * Logout function
   * 
   * Clears token and user state.
   */
  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setUser(null);
  }, []);
  
  /**
   * Check authentication on mount
   * 
   * If a token exists, validate it and get user info.
   */
  useEffect(() => {
    async function checkAuth() {
      const token = localStorage.getItem('token');
      
      if (!token) {
        setIsLoading(false);
        return;
      }
      
      try {
        const response = await authService.getCurrentUser();
        
        if (response.success) {
          setUser(response.data.user);
        } else {
          // Token is invalid, clear it
          localStorage.removeItem('token');
        }
      } catch (error) {
        // Token is invalid or expired
        localStorage.removeItem('token');
      } finally {
        setIsLoading(false);
      }
    }
    
    checkAuth();
  }, []);
  
  // Context value
  const value = {
    // State
    user,
    isAuthenticated: !!user,
    isLoading,
    
    // Functions
    login,
    logout,
    can,
    hasRole,
    isSuperAdmin,
  };
  
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * useAuth Hook
 * 
 * Custom hook to access auth context.
 * Throws error if used outside of AuthProvider.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
}

export default AuthContext;
