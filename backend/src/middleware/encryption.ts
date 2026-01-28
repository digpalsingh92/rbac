/**
 * Encryption Middleware
 * 
 * Handles automatic encryption of responses and decryption of request bodies.
 * This prevents casual inspection of API data in browser dev tools.
 */

import { Request, Response, NextFunction } from 'express';
import { encrypt, decrypt, isEncrypted } from '../utils/crypto';

/**
 * Decrypt Request Middleware
 * 
 * Decrypts incoming request body if it's encrypted.
 * Expects body in format: { encrypted: "iv:authTag:data" }
 */
export function decryptRequest(req: Request, res: Response, next: NextFunction): void {
  try {
    // Check if request body contains encrypted data
    if (req.body && req.body.encrypted && typeof req.body.encrypted === 'string') {
      const decryptedData = decrypt(req.body.encrypted);
      req.body = decryptedData;
    }
    next();
  } catch (error) {
    console.error('Request decryption error:', error);
    res.status(400).json({
      success: false,
      message: 'Invalid encrypted request data',
    });
  }
}

/**
 * Encrypt Response Middleware
 * 
 * Overrides res.json to automatically encrypt all responses.
 * The encrypted response format: { encrypted: "iv:authTag:data" }
 */
export function encryptResponse(req: Request, res: Response, next: NextFunction): void {
  // Store the original json method
  const originalJson = res.json.bind(res);
  
  // Override res.json to encrypt the response
  res.json = function (data: any): Response {
    try {
      // Don't encrypt if it's already an error about encryption
      // or if the client doesn't support encryption (check header)
      const acceptEncrypted = req.headers['x-accept-encrypted'] === 'true';
      
      if (acceptEncrypted) {
        const encryptedData = encrypt(data);
        return originalJson({ encrypted: encryptedData });
      }
      
      // If client doesn't request encryption, send plain response
      return originalJson(data);
    } catch (error) {
      console.error('Response encryption error:', error);
      return originalJson({
        success: false,
        message: 'Failed to process response',
      });
    }
  };
  
  next();
}

/**
 * Combined encryption middleware
 * 
 * Applies both request decryption and response encryption.
 */
export function cryptoMiddleware(req: Request, res: Response, next: NextFunction): void {
  // First set up response encryption
  const originalJson = res.json.bind(res);
  
  res.json = function (data: any): Response {
    try {
      const acceptEncrypted = req.headers['x-accept-encrypted'] === 'true';
      
      if (acceptEncrypted) {
        const encryptedData = encrypt(data);
        return originalJson({ encrypted: encryptedData });
      }
      
      return originalJson(data);
    } catch (error) {
      console.error('Response encryption error:', error);
      return originalJson({
        success: false,
        message: 'Failed to process response',
      });
    }
  };
  
  // Then handle request decryption
  try {
    if (req.body && req.body.encrypted && typeof req.body.encrypted === 'string') {
      const decryptedData = decrypt(req.body.encrypted);
      req.body = decryptedData;
    }
    next();
  } catch (error) {
    console.error('Request decryption error:', error);
    res.status(400).json({
      success: false,
      message: 'Invalid encrypted request data',
    });
  }
}
