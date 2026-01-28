/**
 * Login Page
 * 
 * Handles user authentication with email and password.
 * Redirects to properties page on successful login.
 */

import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './LoginPage.css';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Redirect destination after login
  const from = location.state?.from?.pathname || '/properties';
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    try {
      const result = await login(email, password);
      
      if (result.success) {
        navigate(from, { replace: true });
      } else {
        setError(result.message || 'Login failed');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };
  
  /**
   * Quick login helper for demo purposes
   * Pre-fills form with test account credentials
   */
  const quickLogin = (testEmail) => {
    setEmail(testEmail);
    setPassword('password123');
  };
  
  return (
    <div className="login-page">
      <div className="login-container fade-in">
        {/* Header */}
        <div className="login-header">
          <div className="login-logo">⚡</div>
          <h1 className="login-title">RBAC Demo</h1>
          <p className="login-subtitle">Role-Based Access Control</p>
        </div>
        
        {/* Login Form */}
        <form onSubmit={handleSubmit} className="login-form">
          {error && (
            <div className="alert alert-error">{error}</div>
          )}
          
          <div className="form-group">
            <label htmlFor="email" className="form-label">Email</label>
            <input
              id="email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              autoFocus
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password" className="form-label">Password</label>
            <input
              id="password"
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>
          
          <button 
            type="submit" 
            className="btn btn-primary login-btn"
            disabled={isLoading}
          >
            {isLoading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        
        {/* Quick Login (Demo) */}
        <div className="login-demo">
          <p className="login-demo-title">Quick Login (Demo)</p>
          <div className="login-demo-accounts">
            <button 
              type="button"
              className="login-demo-btn super-admin"
              onClick={() => quickLogin('admin@example.com')}
            >
              Super Admin
            </button>
            <button 
              type="button"
              className="login-demo-btn owner"
              onClick={() => quickLogin('owner1@example.com')}
            >
              Owner
            </button>
            <button 
              type="button"
              className="login-demo-btn manager"
              onClick={() => quickLogin('manager1@example.com')}
            >
              Manager
            </button>
          </div>
          <p className="login-demo-hint">Password: password123</p>
        </div>
      </div>
    </div>
  );
}
