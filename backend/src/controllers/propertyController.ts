/**
 * Property Controller
 * 
 * Handles CRUD operations for properties.
 * 
 * IMPORTANT: All authorization is handled by middleware.
 * Controllers should NOT contain any authorization logic.
 * By the time a request reaches the controller, it's already authorized.
 */

import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { Property, PropertyUser, User, PROPERTY_ROLES } from '../models';
import { ROLES } from '../permissions';

/**
 * Create Property
 * 
 * POST /api/properties
 * Body: { name, address, description?, amenities? }
 * 
 * Creates a new property with the current user as owner.
 * Middleware: requireAuth, requirePermission(PROPERTY_CREATE)
 */
export async function createProperty(req: Request, res: Response): Promise<void> {
  try {
    const { name, address, description, amenities } = req.body;
    const user = req.user!; // Safe because requireAuth middleware ran
    
    // Validate input
    if (!name || !address) {
      res.status(400).json({
        success: false,
        message: 'Property name and address are required.',
      });
      return;
    }
    
    // Create the property
    const property = await Property.create({
      name,
      address,
      description,
      amenities,
      owner: user._id,
    });
    
    // Create PropertyUser relationship (owner)
    await PropertyUser.create({
      user: user._id,
      property: property._id,
      role: PROPERTY_ROLES.OWNER,
    });
    
    res.status(201).json({
      success: true,
      message: 'Property created successfully.',
      data: { property },
    });
  } catch (error) {
    console.error('Create property error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create property.',
    });
  }
}

/**
 * Get All Properties (for current user)
 * 
 * GET /api/properties
 * 
 * Returns properties the user has access to.
 * - Super Admin: All properties
 * - Others: Only properties they're assigned to
 * 
 * Middleware: requireAuth
 */
export async function getProperties(req: Request, res: Response): Promise<void> {
  try {
    const user = req.user!;
    
    let properties;
    
    // Super Admin can see all properties
    if (user.role === ROLES.SUPER_ADMIN) {
      properties = await Property.find()
        .populate('owner', 'name email')
        .sort({ createdAt: -1 });
    } else {
      // Get properties user has access to via PropertyUser
      const propertyUsers = await PropertyUser.find({ user: user._id })
        .populate({
          path: 'property',
          populate: { path: 'owner', select: 'name email' },
        });
      
      properties = propertyUsers.map(pu => ({
        ...((pu.property as any).toObject()),
        userRole: pu.role, // Include user's role for this property
      }));
    }
    
    res.status(200).json({
      success: true,
      data: { properties },
    });
  } catch (error) {
    console.error('Get properties error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch properties.',
    });
  }
}

/**
 * Get Single Property
 * 
 * GET /api/properties/:id
 * 
 * Returns a specific property by ID.
 * Middleware: requireAuth, requirePermission(PROPERTY_VIEW), requirePropertyAccess
 */
export async function getProperty(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    
    const property = await Property.findById(id)
      .populate('owner', 'name email mobile');
    
    if (!property) {
      res.status(404).json({
        success: false,
        message: 'Property not found.',
      });
      return;
    }
    
    // Get all users assigned to this property (include mobile for manager details)
    const assignedUsers = await PropertyUser.find({ property: id })
      .populate('user', 'name email mobile role');
    
    res.status(200).json({
      success: true,
      data: {
        property,
        assignedUsers: assignedUsers.map(au => ({
          user: au.user,
          propertyRole: au.role,
        })),
      },
    });
  } catch (error) {
    console.error('Get property error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch property.',
    });
  }
}

/**
 * Update Property
 * 
 * PUT /api/properties/:id
 * Body: { name?, address?, description? }
 * 
 * Updates a property's details.
 * Middleware: requireAuth, requirePermission(PROPERTY_UPDATE), requirePropertyAccess
 */
export async function updateProperty(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { name, address, description } = req.body;
    
    const property = await Property.findById(id);
    
    if (!property) {
      res.status(404).json({
        success: false,
        message: 'Property not found.',
      });
      return;
    }
    
    // Update fields if provided
    if (name) property.name = name;
    if (address) property.address = address;
    if (description !== undefined) property.description = description;
    
    await property.save();
    
    res.status(200).json({
      success: true,
      message: 'Property updated successfully.',
      data: { property },
    });
  } catch (error) {
    console.error('Update property error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update property.',
    });
  }
}

/**
 * Delete Property
 * 
 * DELETE /api/properties/:id
 * 
 * Deletes a property and all associated PropertyUser records.
 * Middleware: requireAuth, requirePermission(PROPERTY_DELETE), requirePropertyOwner
 */
export async function deleteProperty(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    
    const property = await Property.findById(id);
    
    if (!property) {
      res.status(404).json({
        success: false,
        message: 'Property not found.',
      });
      return;
    }
    
    // Delete all PropertyUser records for this property
    await PropertyUser.deleteMany({ property: id });
    
    // Delete the property
    await Property.findByIdAndDelete(id);
    
    res.status(200).json({
      success: true,
      message: 'Property deleted successfully.',
    });
  } catch (error) {
    console.error('Delete property error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete property.',
    });
  }
}

/**
 * Assign Manager to Property
 * 
 * POST /api/properties/:id/assign-manager
 * Body: { name, email, mobile, password? }
 * 
 * Assigns a manager to a property. If the user doesn't exist, creates them first.
 * Only property owners (or Super Admin) can assign managers.
 * 
 * Middleware: requireAuth, requirePropertyOwner
 */
export async function assignManager(req: Request, res: Response): Promise<void> {
  try {
    const { id: propertyId } = req.params;
    const { name, email, mobile, password } = req.body;
    
    // Validate required input
    if (!name || !email) {
      res.status(400).json({
        success: false,
        message: 'Manager name and email are required.',
      });
      return;
    }
    
    // Check if property exists
    const property = await Property.findById(propertyId);
    
    if (!property) {
      res.status(404).json({
        success: false,
        message: 'Property not found.',
      });
      return;
    }
    
    // Check if user already exists by email
    let userToAssign = await User.findOne({ email: email.toLowerCase() });
    let isNewUser = false;
    
    if (!userToAssign) {
      // Create new manager user
      // Generate a default password if not provided
      const defaultPassword = password || 'manager123';
      
      userToAssign = await User.create({
        name,
        email: email.toLowerCase(),
        mobile,
        password: defaultPassword,
        role: ROLES.MANAGER,
      });
      isNewUser = true;
    } else {
      // Update existing user's mobile if provided and different
      if (mobile && userToAssign.mobile !== mobile) {
        userToAssign.mobile = mobile;
        await userToAssign.save();
      }
    }
    
    // Check if user is already assigned to this property
    const existingAssignment = await PropertyUser.findOne({
      user: userToAssign._id,
      property: propertyId,
    });
    
    if (existingAssignment) {
      res.status(409).json({
        success: false,
        message: 'This user is already assigned to this property.',
      });
      return;
    }
    
    // Create the assignment
    const assignment = await PropertyUser.create({
      user: userToAssign._id,
      property: propertyId,
      role: PROPERTY_ROLES.MANAGER,
    });
    
    res.status(201).json({
      success: true,
      message: isNewUser 
        ? `Manager created and assigned successfully. Default password: ${password || 'manager123'}` 
        : 'Manager assigned successfully.',
      data: {
        assignment: {
          user: {
            _id: userToAssign._id,
            name: userToAssign.name,
            email: userToAssign.email,
            mobile: userToAssign.mobile,
            role: userToAssign.role,
          },
          propertyRole: assignment.role,
        },
        isNewUser,
      },
    });
  } catch (error: any) {
    console.error('Assign manager error:', error);
    
    // Handle duplicate email error
    if (error.code === 11000) {
      res.status(409).json({
        success: false,
        message: 'A user with this email already exists.',
      });
      return;
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to assign manager.',
    });
  }
}

/**
 * Remove Manager from Property
 * 
 * DELETE /api/properties/:id/managers/:userId
 * 
 * Removes a manager from a property.
 * Only property owners (or Super Admin) can remove managers.
 * 
 * Middleware: requireAuth, requirePropertyOwner
 */
export async function removeManager(req: Request, res: Response): Promise<void> {
  try {
    const { id: propertyId, userId } = req.params;
    
    // Check if the assignment exists
    const assignment = await PropertyUser.findOne({
      user: userId,
      property: propertyId,
      role: PROPERTY_ROLES.MANAGER, // Can only remove managers, not owners
    });
    
    if (!assignment) {
      res.status(404).json({
        success: false,
        message: 'Manager assignment not found.',
      });
      return;
    }
    
    await assignment.deleteOne();
    
    res.status(200).json({
      success: true,
      message: 'Manager removed successfully.',
    });
  } catch (error) {
    console.error('Remove manager error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove manager.',
    });
  }
}
