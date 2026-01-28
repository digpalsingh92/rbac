/**
 * User Model
 * 
 * Represents a user in the system with authentication and role information.
 * Users can be Super Admin, Owner, or Manager based on their role.
 */

import mongoose, { Document, Schema, Model } from 'mongoose';
import bcrypt from 'bcryptjs';
import { Role, ROLES } from '../permissions';

// Interface for User document methods
export interface IUser {
  email: string;
  password: string;
  role: Role;
  name: string;
  mobile?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Interface for User instance methods
export interface IUserMethods {
  comparePassword(candidatePassword: string): Promise<boolean>;
}

// Interface for User document (combines data + methods)
export interface IUserDocument extends IUser, IUserMethods, Document {}

// Interface for User model static methods
export interface IUserModel extends Model<IUserDocument> {
  findByEmail(email: string): Promise<IUserDocument | null>;
}

// Schema definition
const userSchema = new Schema<IUserDocument, IUserModel>(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      // Basic email validation
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Don't include password in queries by default
    },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.MANAGER,
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    mobile: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt automatically
  }
);

userSchema.pre('save', async function (next) {
  // Skip if password hasn't been modified
  if (!this.isModified('password')) {
    return next();
  }
  
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  // 'this.password' might not be selected, so we need to handle that case
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.statics.findByEmail = function (email: string) {
  return this.findOne({ email }).select('+password');
};

export const User = mongoose.model<IUserDocument, IUserModel>('User', userSchema);
