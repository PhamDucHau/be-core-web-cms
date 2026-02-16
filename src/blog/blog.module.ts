/**
 * Blog Module
 *
 * NestJS module for Blog feature.
 * Registers the Blog schema, service, and controller.
 */

import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Blog, BlogSchema } from './schemas/blog.schema';
import { BlogController } from './blog.controller';
import { BlogService } from './blog.service';
import { AuthGuard } from '../guards/auth.guard';

@Module({
  imports: [
    // Register Blog schema with Mongoose
    MongooseModule.forFeature([
      {
        name: Blog.name,
        schema: BlogSchema,
      },
    ]),
  ],
  controllers: [BlogController],
  providers: [BlogService, AuthGuard],
  exports: [BlogService], // Export for use in other modules
})
export class BlogModule {}
