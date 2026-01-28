/**
 * Authentication Middleware
 * 
 * Verifies JWT tokens and attaches user to request.
 * This is the foundation for all authorization checks.
 */

import { Request, Response, NextFunction } from 'express';
import { User } from '../models';
import { extractTokenFromHeader, verifyToken } from '../utils/jwt';
import { Types } from 'mongoose';

/**
 * requireAuth Middleware
 * 
 * Ensures the request has a valid JWT token and attaches the user to req.user.
 * All protected routes should use this middleware first.
 * 
 * Flow:
 * 1. Extract token from Authorization header
 * 2. Verify token is valid and not expired
 * 3. Fetch user from database
 * 4. Attach user to request
 */
export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // Step 1: Extract token from header
    const token = extractTokenFromHeader(req.headers.authorization);
    
    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Authentication required. Please provide a valid token.',
      });
      return;
    }
    
    // Step 2: Verify token
    const payload = verifyToken(token);
    
    if (!payload) {
      res.status(401).json({
        success: false,
        message: 'Invalid or expired token. Please login again.',
      });
      return;
    }
    
    // Step 3: Fetch user from database
    // We need fresh user data to ensure role hasn't changed
    const user = await User.findById(new Types.ObjectId(payload.userId));
    
    if (!user) {
      res.status(401).json({
        success: false,
        message: 'User not found. Account may have been deleted.',
      });
      return;
    }
    
    // Step 4: Attach user to request
    req.user = user;
    
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Authentication failed due to server error.',
    });
  }
}
