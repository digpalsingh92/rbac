/**
 * Authentication Controller
 * 
 * Handles user authentication operations.
 * Note: Authorization logic is handled by middleware, not here.
 */

import { Request, Response } from 'express';
import { User } from '../models';
import { generateToken } from '../utils/jwt';
import { getPermissionsForRole } from '../permissions';
import { Types } from 'mongoose';

/**
 * Login Handler
 * 
 * POST /api/auth/login
 * Body: { email, password }
 * 
 * Returns JWT token and user info on successful login.
 */
export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body;
    
    // Validate input
    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
      return;
    }
    
    // Find user by email (include password for comparison)
    const user = await User.findByEmail(email);
    
    if (!user) {
      // Use generic message to prevent user enumeration
      res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
      return;
    }
    
    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    
    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
      return;
    }
    
    // Generate JWT token
    const token = generateToken(user._id as Types.ObjectId, user.role);
    
    // Get permissions for the user's role
    const permissions = getPermissionsForRole(user.role);
    
    // Return success response
    res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: {
        token,
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          role: user.role,
          permissions,
        },
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed due to server error.',
    });
  }
}

/**
 * Get Current User Handler
 * 
 * GET /api/auth/me
 * 
 * Returns the currently authenticated user's info.
 * Requires authentication (use requireAuth middleware).
 */
export async function getCurrentUser(req: Request, res: Response): Promise<void> {
  try {
    // User is attached by requireAuth middleware
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Not authenticated.',
      });
      return;
    }
    
    const permissions = getPermissionsForRole(req.user.role);
    
    res.status(200).json({
      success: true,
      data: {
        user: {
          id: req.user._id,
          email: req.user.email,
          name: req.user.name,
          role: req.user.role,
          permissions,
        },
      },
    });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user info.',
    });
  }
}

/**
 * Register Handler (Admin only - for seeding/testing)
 * 
 * POST /api/auth/register
 * Body: { email, password, name, role }
 * 
 * Creates a new user. In production, this might be restricted to admins.
 */
export async function register(req: Request, res: Response): Promise<void> {
  try {
    const { email, password, name, role } = req.body;
    
    // Validate required fields
    if (!email || !password || !name) {
      res.status(400).json({
        success: false,
        message: 'Email, password, and name are required.',
      });
      return;
    }
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    
    if (existingUser) {
      res.status(409).json({
        success: false,
        message: 'User with this email already exists.',
      });
      return;
    }
    
    // Create new user
    const user = await User.create({
      email,
      password,
      name,
      role: role || 'MANAGER', // Default to MANAGER if not specified
    });
    
    // Generate token for immediate login
    const token = generateToken(user._id as Types.ObjectId, user.role);
    const permissions = getPermissionsForRole(user.role);
    
    res.status(201).json({
      success: true,
      message: 'User registered successfully.',
      data: {
        token,
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          role: user.role,
          permissions,
        },
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed due to server error.',
    });
  }
}
