/**
 * Property Routes
 * 
 * Defines all property-related endpoints with proper authorization.
 * 
 * Authorization is implemented in layers:
 * 1. requireAuth - Ensures user is authenticated
 * 2. requirePermission - Checks if user's role has the required permission
 * 3. requirePropertyAccess/Owner - Checks ownership/relationship access
 * 
 * The order matters! Permission checks run before ownership checks.
 */

import { Router } from 'express';
import {
  createProperty,
  getProperties,
  getProperty,
  updateProperty,
  deleteProperty,
  assignManager,
  removeManager,
} from '../controllers/propertyController';
import {
  requireAuth,
  requirePermission,
  requirePropertyAccess,
  requirePropertyOwner,
} from '../middleware';
import { PERMISSIONS } from '../permissions';

const router = Router();

/**
 * POST /api/properties
 * 
 * Create a new property.
 * 
 * Authorization:
 * - Must be authenticated
 * - Must have property:create permission (OWNER only - Super Admin cannot create)
 * 
 * The creator automatically becomes the property owner.
 * Super Admin manages existing properties but doesn't create new ones.
 */
router.post(
  '/',
  requireAuth,
  requirePermission(PERMISSIONS.PROPERTY_CREATE),
  createProperty
);

/**
 * GET /api/properties
 * 
 * List all properties the user has access to.
 * 
 * Authorization:
 * - Must be authenticated
 * 
 * Results are filtered by access:
 * - Super Admin: sees all properties
 * - Others: only properties they're assigned to
 */
router.get(
  '/',
  requireAuth,
  getProperties
);

/**
 * GET /api/properties/:id
 * 
 * Get a specific property by ID.
 * 
 * Authorization:
 * - Must be authenticated
 * - Must have property:view permission
 * - Must have access to this specific property (owner, manager, or super admin)
 */
router.get(
  '/:id',
  requireAuth,
  requirePermission(PERMISSIONS.PROPERTY_VIEW),
  requirePropertyAccess('id'),
  getProperty
);

/**
 * PUT /api/properties/:id
 * 
 * Update a property.
 * 
 * Authorization:
 * - Must be authenticated
 * - Must have property:update permission
 * - Must have access to this property
 * 
 * Note: Managers with access can update if they have the permission.
 * If you want only owners to update, use requirePropertyOwner instead.
 */
router.put(
  '/:id',
  requireAuth,
  requirePermission(PERMISSIONS.PROPERTY_UPDATE),
  requirePropertyAccess('id'), // Managers can update too if they have permission
  updateProperty
);

/**
 * DELETE /api/properties/:id
 * 
 * Delete a property.
 * 
 * Authorization:
 * - Must be authenticated
 * - Must have property:delete permission
 * - Must be the property OWNER (not just a manager)
 * 
 * This is a destructive action, so we require ownership, not just access.
 */
router.delete(
  '/:id',
  requireAuth,
  requirePermission(PERMISSIONS.PROPERTY_DELETE),
  requirePropertyOwner('id'), // Only owner can delete
  deleteProperty
);

/**
 * POST /api/properties/:id/assign-manager
 * 
 * Assign a manager to a property.
 * 
 * Authorization:
 * - Must be authenticated
 * - Must be the property owner (or super admin)
 * 
 * Body: { userId: string }
 */
router.post(
  '/:id/assign-manager',
  requireAuth,
  requirePropertyOwner('id'), // Only owner can assign managers
  assignManager
);

/**
 * DELETE /api/properties/:id/managers/:userId
 * 
 * Remove a manager from a property.
 * 
 * Authorization:
 * - Must be authenticated
 * - Must be the property owner (or super admin)
 */
router.delete(
  '/:id/managers/:userId',
  requireAuth,
  requirePropertyOwner('id'), // Only owner can remove managers
  removeManager
);

export default router;
