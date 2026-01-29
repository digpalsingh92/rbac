import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken';
import { config } from '../config';
import { Role } from '../permissions';
import { Types } from 'mongoose';

export interface TokenPayload extends JwtPayload {
  userId: string;
  role: Role;
}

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

export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, config.jwtSecret) as TokenPayload;
    return decoded;
  } catch (error) {
    return null;
  }
}

export function extractTokenFromHeader(authHeader: string | undefined): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  
  return authHeader.slice(7);
}
