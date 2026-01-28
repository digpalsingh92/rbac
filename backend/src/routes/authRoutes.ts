/**
 * Authentication Routes
 * 
 * Handles user authentication endpoints.
 */

import { Router } from 'express';
import { login, register, getCurrentUser } from '../controllers/authController';
import { requireAuth } from '../middleware';

const router = Router();

/**
 * POST /api/auth/login
 * 
 * Public route - authenticates user and returns JWT token.
 * No middleware required.
 */
router.post('/login', login);

/**
 * POST /api/auth/register
 * 
 * Public route - registers a new user.
 * In production, you might want to restrict this to admins only.
 */
router.post('/register', register);

/**
 * GET /api/auth/me
 * 
 * Protected route - returns current user info.
 * Requires valid JWT token.
 */
router.get('/me', requireAuth, getCurrentUser);

export default router;
