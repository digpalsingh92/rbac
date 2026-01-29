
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

router.post(
  '/',
  requireAuth,
  requirePermission(PERMISSIONS.PROPERTY_CREATE),
  createProperty
);

router.get(
  '/',
  requireAuth,
  getProperties
);

router.get(
  '/:id',
  requireAuth,
  requirePermission(PERMISSIONS.PROPERTY_VIEW),
  requirePropertyAccess('id'),
  getProperty
);

router.put(
  '/:id',
  requireAuth,
  requirePermission(PERMISSIONS.PROPERTY_UPDATE),
  requirePropertyAccess('id'),
  updateProperty
);

router.delete(
  '/:id',
  requireAuth,
  requirePermission(PERMISSIONS.PROPERTY_DELETE),
  requirePropertyOwner('id'),
  deleteProperty
);

router.post(
  '/:id/assign-manager',
  requireAuth,
  requirePropertyOwner('id'),
  assignManager
);

router.delete(
  '/:id/managers/:userId',
  requireAuth,
  requirePropertyOwner('id'),
  removeManager
);

export default router;
