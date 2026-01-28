/**
 * Routes Index
 * 
 * Aggregates all route modules and exports a single router.
 */

import { Router } from 'express';
import authRoutes from './authRoutes';
import propertyRoutes from './propertyRoutes';

const router = Router();

// Mount route modules
router.use('/auth', authRoutes);
router.use('/properties', propertyRoutes);

export default router;
