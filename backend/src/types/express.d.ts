/**
 * Express Type Extensions
 * 
 * Extends Express Request type to include authenticated user information.
 * This allows TypeScript to recognize req.user in route handlers.
 */

import { IUserDocument } from '../models/User';

declare global {
  namespace Express {
    interface Request {
      /**
       * Authenticated user attached by auth middleware
       * Will be undefined for unauthenticated routes
       */
      user?: IUserDocument;
    }
  }
}

export {};
