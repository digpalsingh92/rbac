/**
 * Application Configuration
 * 
 * Centralizes all environment variables and configuration settings.
 * In production, these should be set via environment variables.
 */

import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

export const config = {
  // MongoDB connection string
  mongodbUri: process.env.MONGODB_URI || 'mongodb+srv://Digpal:EcommerceBackend01Cluster@ecommerce-backend.p45npbs.mongodb.net/ecommerce_backend?retryWrites=true&w=majority&appName=Rental_demo',
  
  // JWT settings
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  
  // Server settings
  port: parseInt(process.env.PORT || '5001', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // CORS settings
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  
  // Encryption key for API payload encryption (32 characters for AES-256)
  encryptionKey: process.env.ENCRYPTION_KEY || 'rbac-demo-secret-key-32-chars!!',
};

// Validate required configuration in production
if (config.nodeEnv === 'production') {
  const requiredEnvVars = ['MONGODB_URI', 'JWT_SECRET'];
  const missing = requiredEnvVars.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}
