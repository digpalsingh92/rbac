import { Router } from 'express';
import authRoutes from './authRoutes';
import propertyRoutes from './propertyRoutes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/properties', propertyRoutes);

export default router;
