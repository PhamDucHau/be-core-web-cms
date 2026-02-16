/**
 * Blog Schema
 *
 * Defines the MongoDB schema for the Blog entity.
 * Uses Mongoose decorators for schema definition with timestamps.
 *
 * @collection blogs
 */

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

/**
 * Blog Schema
 * Main blog entity for the CMS platform
 */
@Schema({
  collection: 'blogs',
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: function (doc, ret:any) {
      ret.id = ret._id;
      return ret;
    },
  },
})
export class Blog extends Document {
  /**
   * Blog title - displayed to users
   */
  @Prop({
    required: true,
    trim: true,
    index: true,
  })
  title: string;

  /**
   * Blog description/content
   */
  @Prop({
    required: true,
    trim: true,
  })
  description: string;

  /**
   * Blog image URL
   */
  @Prop({
    required: true,
    trim: true,
  })
  image: string;

  /**
   * URL-friendly slug - auto-generated from title if not provided
   */
  @Prop({
    unique: true,
    trim: true,
    index: true,
  })
  slug: string;

  /**
   * Publication status
   */
  @Prop({
    type: Boolean,
    default: false,
    index: true,
  })
  isPublished: boolean;

  /**
   * Soft delete flag - blogs are never hard deleted
   */
  @Prop({
    type: Boolean,
    default: false,
    index: true,
  })
  isDeleted: boolean;

  /**
   * Timestamp fields - auto-managed by Mongoose
   */
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Create the Mongoose schema from the class
 */
export const BlogSchema = SchemaFactory.createForClass(Blog);

/**
 * Index for text search on title and description
 */
BlogSchema.index({ title: 'text', description: 'text' });

/**
 * Compound index for common queries
 */
BlogSchema.index({ isPublished: 1, isDeleted: 1 });
BlogSchema.index({ createdAt: -1, isDeleted: 1 });
