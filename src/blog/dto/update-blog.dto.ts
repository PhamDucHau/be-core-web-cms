/**
 * Update Blog DTO
 *
 * Data Transfer Object for updating an existing blog post.
 * Extends CreateBlogDto with PartialType to make all fields optional.
 */

import { PartialType } from '@nestjs/swagger';
import { CreateBlogDto } from './create-blog.dto';

/**
 * Update Blog DTO
 * All fields are optional - only provided fields will be updated
 */
export class UpdateBlogDto extends PartialType(CreateBlogDto) {}
