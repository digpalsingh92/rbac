/**
 * Authorization Middleware
 * 
 * Implements the three layers of access control:
 * 1. Role-based: Does the user have the required role?
 * 2. Permission-based: Does the user's role grant this permission?
 * 3. Ownership-based: Does the user have access to this specific resource?
 * 
 * IMPORTANT: These middleware functions assume requireAuth has already run.
 * They will fail if req.user is not present.
 */

import { Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';
import { Role, ROLES, Permission, roleHasPermission } from '../permissions';
import { PropertyUser } from '../models';

/**
 * Check if user is Super Admin
 * 
 * Super Admin bypasses OWNERSHIP checks (can manage any property)
 * but does NOT bypass PERMISSION checks (can't create properties).
 * This is a helper used by other middleware.
 */
function isSuperAdmin(req: Request): boolean {
  return req.user?.role === ROLES.SUPER_ADMIN;
}

/**
 * requireRole Middleware Factory
 * 
 * Creates middleware that checks if user has one of the allowed roles.
 * Use this when specific roles are required regardless of permissions.
 * 
 * NOTE: Prefer requirePermission() over this for most use cases.
 * 
 * @param allowedRoles - Array of roles that can access the route
 * @returns Express middleware function
 * 
 * @example
 * router.get('/admin/users', requireAuth, requireRole([ROLES.SUPER_ADMIN]), listUsers);
 */
export function requireRole(allowedRoles: Role[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    // Safety check: ensure auth middleware ran first
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
      return;
    }
    
    // Check if user's role is in the allowed list
    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${allowedRoles.join(' or ')}.`,
      });
      return;
    }
    
    next();
  };
}

/**
 * requirePermission Middleware Factory
 * 
 * Creates middleware that checks if user's role grants a specific permission.
 * This is more granular than role checks and should be preferred for action-based authorization.
 * 
 * NOTE: Super Admin does NOT bypass this check - they have specific permissions.
 * For example, Super Admin cannot create properties (only owners can).
 * 
 * @param permission - The permission required to access the route
 * @returns Express middleware function
 * 
 * @example
 * router.post('/properties', requireAuth, requirePermission(PERMISSIONS.PROPERTY_CREATE), createProperty);
 */
export function requirePermission(permission: Permission) {
  return (req: Request, res: Response, next: NextFunction): void => {
    // Safety check: ensure auth middleware ran first
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
      return;
    }
    
    // Check if user's role has the required permission
    // Note: Super Admin also goes through this check - they don't bypass permissions
    if (!roleHasPermission(req.user.role, permission)) {
      res.status(403).json({
        success: false,
        message: `Access denied. Required permission: ${permission}.`,
      });
      return;
    }
    
    next();
  };
}

/**
 * requirePropertyAccess Middleware Factory
 * 
 * Creates middleware that checks if user has access to a specific property.
 * This implements ownership/relationship-based access control.
 * 
 * Access is granted if:
 * - User is Super Admin (bypasses all checks)
 * - User is the property owner (has OWNER role in PropertyUser)
 * - User is assigned as manager (has MANAGER role in PropertyUser)
 * 
 * @param paramName - Name of the route parameter containing property ID (default: "id")
 * @returns Express middleware function
 * 
 * @example
 * router.get('/properties/:id', requireAuth, requirePropertyAccess('id'), getProperty);
 * router.put('/properties/:propertyId', requireAuth, requirePropertyAccess('propertyId'), updateProperty);
 */
export function requirePropertyAccess(paramName: string = 'id') {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Safety check: ensure auth middleware ran first
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required.',
        });
        return;
      }
      
      // Super Admin has access to all properties
      if (isSuperAdmin(req)) {
        return next();
      }
      
      // Get property ID from route parameters
      const propertyId = req.params[paramName];
      
      if (!propertyId) {
        res.status(400).json({
          success: false,
          message: `Property ID not found in route parameter: ${paramName}`,
        });
        return;
      }
      
      // Validate ObjectId format
      if (!Types.ObjectId.isValid(propertyId)) {
        res.status(400).json({
          success: false,
          message: 'Invalid property ID format.',
        });
        return;
      }
      
      // Check if user has any relationship with this property
      const propertyUser = await PropertyUser.findUserPropertyRole(
        req.user._id as Types.ObjectId,
        new Types.ObjectId(propertyId)
      );
      
      if (!propertyUser) {
        res.status(403).json({
          success: false,
          message: 'Access denied. You do not have access to this property.',
        });
        return;
      }
      
      // User has access - attach property role to request for potential later use
      // This can be useful if you need to check the specific role in the controller
      (req as any).propertyRole = propertyUser.role;
      
      next();
    } catch (error) {
      console.error('Property access middleware error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to verify property access.',
      });
    }
  };
}

/**
 * requirePropertyOwner Middleware Factory
 * 
 * Stricter version of requirePropertyAccess that requires OWNER role specifically.
 * Managers will be denied even if they have access to the property.
 * 
 * Super Admin bypasses this check - they can manage any property (but still
 * need the permission to perform the action via requirePermission).
 * 
 * @param paramName - Name of the route parameter containing property ID (default: "id")
 * @returns Express middleware function
 * 
 * @example
 * router.delete('/properties/:id', requireAuth, requirePermission(...), requirePropertyOwner('id'), deleteProperty);
 */
export function requirePropertyOwner(paramName: string = 'id') {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Safety check: ensure auth middleware ran first
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required.',
        });
        return;
      }
      
      // Super Admin can manage any property (bypasses ownership check)
      if (isSuperAdmin(req)) {
        return next();
      }
      
      // Get property ID from route parameters
      const propertyId = req.params[paramName];
      
      if (!propertyId || !Types.ObjectId.isValid(propertyId)) {
        res.status(400).json({
          success: false,
          message: 'Invalid property ID.',
        });
        return;
      }
      
      // Check if user is the owner of this property
      const propertyUser = await PropertyUser.findOne({
        user: req.user._id,
        property: new Types.ObjectId(propertyId),
        role: 'OWNER', // Specifically require OWNER role
      });
      
      if (!propertyUser) {
        res.status(403).json({
          success: false,
          message: 'Access denied. Only the property owner can perform this action.',
        });
        return;
      }
      
      next();
    } catch (error) {
      console.error('Property owner middleware error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to verify property ownership.',
      });
    }
  };
}
