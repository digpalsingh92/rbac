

import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken';
import { config } from '../config';
import { Role } from '../permissions';
import { Types } from 'mongoose';

// Interface for JWT payload
export interface TokenPayload extends JwtPayload {
  userId: string;
  role: Role;
}

/**
 * Generate a JWT access token
 * 
 * @param userId - The user's MongoDB ObjectId
 * @param role - The user's role
 * @returns Signed JWT token string
 */
export function generateToken(userId: Types.ObjectId, role: Role): string {
  const payload: Omit<TokenPayload, 'iat' | 'exp'> = {
    userId: userId.toString(),
    role,
  };
  
  const options: SignOptions = {
    expiresIn: config.jwtExpiresIn,
  };
  
  return jwt.sign(payload, config.jwtSecret, options);
}

/**
 * Verify and decode a JWT token
 * 
 * @param token - The JWT token to verify
 * @returns Decoded token payload or null if invalid
 */
export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, config.jwtSecret) as TokenPayload;
    return decoded;
  } catch (error) {
    // Token is invalid, expired, or malformed
    return null;
  }
}

/**
 * Extract token from Authorization header
 * 
 * Expects format: "Bearer <token>"
 * 
 * @param authHeader - The Authorization header value
 * @returns The token string or null if not found
 */
export function extractTokenFromHeader(authHeader: string | undefined): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  
  // Remove "Bearer " prefix (7 characters)
  return authHeader.slice(7);
}
