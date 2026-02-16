/**
 * Create Blog DTO
 *
 * Data Transfer Object for creating a new blog post.
 * Uses class-validator for input validation.
 */

import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsUrl,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Create Blog DTO
 */
export class CreateBlogDto {
  @ApiProperty({
    description: 'Blog title',
    example: 'Introduction to NestJS',
    minLength: 1,
    maxLength: 500,
  })
  @IsString()
  @IsNotEmpty({ message: 'Blog title is required' })
  @MinLength(1)
  @MaxLength(500)
  title: string;

  @ApiProperty({
    description: 'Blog description/content',
    example: 'This is a comprehensive guide to NestJS framework...',
  })
  @IsString()
  @IsNotEmpty({ message: 'Blog description is required' })
  description: string;

  @ApiProperty({
    description: 'Blog image URL',
    example: 'https://example.com/images/blog-image.jpg',
  })
  @IsString()
  @IsNotEmpty({ message: 'Blog image is required' })
  image: string;

  @ApiPropertyOptional({
    description: 'URL-friendly slug (auto-generated from title if not provided)',
    example: 'introduction-to-nestjs',
  })
  @IsOptional()
  @IsString()
  @MaxLength(600)
  slug?: string;

  @ApiPropertyOptional({
    description: 'Publication status',
    example: false,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;
}
