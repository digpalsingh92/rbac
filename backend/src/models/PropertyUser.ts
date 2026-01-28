/**
 * PropertyUser Model (Junction Table)
 * 
 * Represents the relationship between Users and Properties.
 * This enables:
 * - One property to have multiple users (owner + managers)
 * - One user to be associated with multiple properties
 * - Storing the role context (OWNER or MANAGER) for each relationship
 * 
 * This is crucial for ownership-based access control.
 */

import mongoose, { Document, Schema, Types, Model } from 'mongoose';

// Allowed roles in property context
// Note: Super Admin doesn't need to be in this table - they have global access
export const PROPERTY_ROLES = {
  OWNER: 'OWNER',
  MANAGER: 'MANAGER',
} as const;

export type PropertyRole = typeof PROPERTY_ROLES[keyof typeof PROPERTY_ROLES];

// Interface for PropertyUser document
export interface IPropertyUser {
  user: Types.ObjectId;
  property: Types.ObjectId;
  role: PropertyRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface IPropertyUserDocument extends IPropertyUser, Document {}

// Interface for static methods
export interface IPropertyUserModel extends Model<IPropertyUserDocument> {
  findUserPropertyRole(userId: Types.ObjectId, propertyId: Types.ObjectId): Promise<IPropertyUserDocument | null>;
  getUserProperties(userId: Types.ObjectId): Promise<IPropertyUserDocument[]>;
  getPropertyUsers(propertyId: Types.ObjectId): Promise<IPropertyUserDocument[]>;
}

// Schema definition
const propertyUserSchema = new Schema<IPropertyUserDocument, IPropertyUserModel>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
    },
    property: {
      type: Schema.Types.ObjectId,
      ref: 'Property',
      required: [true, 'Property reference is required'],
    },
    role: {
      type: String,
      enum: Object.values(PROPERTY_ROLES),
      required: [true, 'Role is required'],
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Compound unique index
 * 
 * Ensures a user can only have one role per property.
 * This prevents duplicate assignments.
 */
propertyUserSchema.index({ user: 1, property: 1 }, { unique: true });

// Index for finding all properties for a user
propertyUserSchema.index({ user: 1, role: 1 });

// Index for finding all users for a property
propertyUserSchema.index({ property: 1, role: 1 });

/**
 * Find the role of a user for a specific property
 * 
 * @param userId - The user's ObjectId
 * @param propertyId - The property's ObjectId
 * @returns The PropertyUser document or null if no relationship exists
 */
propertyUserSchema.statics.findUserPropertyRole = function (
  userId: Types.ObjectId,
  propertyId: Types.ObjectId
) {
  return this.findOne({ user: userId, property: propertyId });
};

/**
 * Get all properties a user has access to
 * 
 * @param userId - The user's ObjectId
 * @returns Array of PropertyUser documents with property details
 */
propertyUserSchema.statics.getUserProperties = function (userId: Types.ObjectId) {
  return this.find({ user: userId }).populate('property');
};

/**
 * Get all users assigned to a property
 * 
 * @param propertyId - The property's ObjectId
 * @returns Array of PropertyUser documents with user details
 */
propertyUserSchema.statics.getPropertyUsers = function (propertyId: Types.ObjectId) {
  return this.find({ property: propertyId }).populate('user', '-password');
};

// Create and export the model
export const PropertyUser = mongoose.model<IPropertyUserDocument, IPropertyUserModel>(
  'PropertyUser',
  propertyUserSchema
);
