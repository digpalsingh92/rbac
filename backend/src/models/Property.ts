import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IProperty {
  name: string;
  address: string;
  owner: Types.ObjectId;
  description?: string;
  amenities?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IPropertyDocument extends IProperty, Document {}

// Schema definition
const propertySchema = new Schema<IPropertyDocument>(
  {
    name: {
      type: String,
      required: [true, 'Property name is required'],
      trim: true,
    },
    address: {
      type: String,
      required: [true, 'Property address is required'],
      trim: true,
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Property must have an owner'],
      // Index for faster queries when looking up properties by owner
      index: true,
    },
    description: {
      type: String,
      trim: true,
    },
    amenities: {
      type: [String],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for finding properties by owner efficiently
propertySchema.index({ owner: 1, createdAt: -1 });

// Create and export the model
export const Property = mongoose.model<IPropertyDocument>('Property', propertySchema);
