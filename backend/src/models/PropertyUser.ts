import mongoose, { Document, Schema, Types, Model } from 'mongoose';

export const PROPERTY_ROLES = {
  OWNER: 'OWNER',
  MANAGER: 'MANAGER',
} as const;

export type PropertyRole = typeof PROPERTY_ROLES[keyof typeof PROPERTY_ROLES];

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
propertyUserSchema.index({ user: 1, property: 1 }, { unique: true });

// Index for finding all properties for a user
propertyUserSchema.index({ user: 1, role: 1 });

// Index for finding all users for a property
propertyUserSchema.index({ property: 1, role: 1 });

propertyUserSchema.statics.findUserPropertyRole = function (
  userId: Types.ObjectId,
  propertyId: Types.ObjectId
) {
  return this.findOne({ user: userId, property: propertyId });
};

propertyUserSchema.statics.getUserProperties = function (userId: Types.ObjectId) {
  return this.find({ user: userId }).populate('property');
};

propertyUserSchema.statics.getPropertyUsers = function (propertyId: Types.ObjectId) {
  return this.find({ property: propertyId }).populate('user', '-password');
};

export const PropertyUser = mongoose.model<IPropertyUserDocument, IPropertyUserModel>(
  'PropertyUser',
  propertyUserSchema
);
