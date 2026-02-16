/**
 * Blog Controller
 *
 * RESTful API endpoints for Blog CRUD operations.
 * Protected by JWT authentication via AuthGuard.
 */

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Patch,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { AuthGuard } from '../guards/auth.guard';
import { BlogService } from './blog.service';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';
import { QueryBlogDto, BlogSortByField, SortOrder } from './dto/query-blog.dto';

@ApiTags('Blogs')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('blogs')
export class BlogController {
  constructor(private readonly blogService: BlogService) {}

  /**
   * Create a new blog
   * POST /blogs
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create a new blog',
    description:
      'Creates a new blog post with the provided data. Slug is auto-generated from title if not provided.',
  })
  @ApiResponse({
    status: 201,
    description: 'Blog created successfully',
    schema: {
      example: {
        message: 'Blog created successfully',
        data: {
          _id: '507f1f77bcf86cd799439011',
          title: 'Introduction to NestJS',
          description: 'This is a comprehensive guide to NestJS framework...',
          image: 'https://example.com/images/blog-image.jpg',
          slug: 'introduction-to-nestjs',
          isPublished: false,
          isDeleted: false,
          createdAt: '2024-01-15T10:30:00.000Z',
          updatedAt: '2024-01-15T10:30:00.000Z',
        },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Bad request - validation failed' })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - invalid or missing token',
  })
  @ApiResponse({ status: 409, description: 'Conflict - slug already exists' })
  async createBlog(@Body() createBlogDto: CreateBlogDto) {
    const blog = await this.blogService.create(createBlogDto);
    return {
      message: 'Blog created successfully',
      data: blog,
    };
  }

  /**
   * Get all blogs with filtering, pagination, and sorting
   * GET /blogs
   */
  @Get()
  @ApiOperation({
    summary: 'Get all blogs',
    description:
      'Retrieves a paginated list of blogs with optional filtering, search, and sorting.',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    description: 'Search by title',
  })
  @ApiQuery({
    name: 'isPublished',
    required: false,
    type: Boolean,
    description: 'Filter by publication status',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Page number or "all" for all records',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page (default: 10)',
  })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    enum: BlogSortByField,
    description: 'Sort field',
  })
  @ApiQuery({
    name: 'sortOrder',
    required: false,
    enum: SortOrder,
    description: 'Sort order (asc/desc)',
  })
  @ApiResponse({
    status: 200,
    description: 'Blogs retrieved successfully',
    schema: {
      example: {
        data: [
          {
            _id: '507f1f77bcf86cd799439011',
            title: 'Introduction to NestJS',
            description: 'This is a comprehensive guide...',
            image: 'https://example.com/images/blog.jpg',
            slug: 'introduction-to-nestjs',
            isPublished: true,
            createdAt: '2024-01-15T10:30:00.000Z',
            updatedAt: '2024-01-15T10:30:00.000Z',
          },
        ],
        pagination: {
          total: 50,
          page: 1,
          limit: 10,
          totalPages: 5,
          hasNextPage: true,
          hasPrevPage: false,
        },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getAllBlogs(@Query() queryDto: QueryBlogDto) {
    return await this.blogService.findAll(queryDto);
  }

  /**
   * Get a single blog by ID
   * GET /blogs/:id
   */
  @Get(':id')
  @ApiOperation({
    summary: 'Get blog by ID',
    description: 'Retrieves a single blog post by its MongoDB ObjectId.',
  })
  @ApiParam({ name: 'id', description: 'Blog MongoDB ObjectId' })
  @ApiResponse({
    status: 200,
    description: 'Blog retrieved successfully',
    schema: {
      example: {
        message: 'Blog retrieved successfully',
        data: {
          _id: '507f1f77bcf86cd799439011',
          title: 'Introduction to NestJS',
          description: 'This is a comprehensive guide to NestJS framework...',
          image: 'https://example.com/images/blog-image.jpg',
          slug: 'introduction-to-nestjs',
          isPublished: true,
          isDeleted: false,
          createdAt: '2024-01-15T10:30:00.000Z',
          updatedAt: '2024-01-15T10:30:00.000Z',
        },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Invalid blog ID format' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Blog not found' })
  async getBlogById(@Param('id') id: string) {
    const blog = await this.blogService.findById(id);
    return {
      message: 'Blog retrieved successfully',
      data: blog,
    };
  }

  /**
   * Update an existing blog
   * PATCH /blogs/:id
   */
  @Patch(':id')
  @ApiOperation({
    summary: 'Update a blog',
    description:
      'Updates an existing blog post. Only provided fields will be modified.',
  })
  @ApiParam({ name: 'id', description: 'Blog MongoDB ObjectId' })
  @ApiResponse({
    status: 200,
    description: 'Blog updated successfully',
    schema: {
      example: {
        message: 'Blog updated successfully',
        data: {
          _id: '507f1f77bcf86cd799439011',
          title: 'Updated Blog Title',
          description: 'Updated description...',
          image: 'https://example.com/images/updated-image.jpg',
          slug: 'updated-blog-title',
          isPublished: true,
          updatedAt: '2024-01-16T14:20:00.000Z',
        },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Bad request - validation failed' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Blog not found' })
  @ApiResponse({ status: 409, description: 'Conflict - slug already exists' })
  async updateBlog(
    @Param('id') id: string,
    @Body() updateBlogDto: UpdateBlogDto,
  ) {
    const blog = await this.blogService.update(id, updateBlogDto);
    return {
      message: 'Blog updated successfully',
      data: blog,
    };
  }

  /**
   * Soft delete a blog
   * DELETE /blogs/:id
   */
  @Delete(':id')
  @ApiOperation({
    summary: 'Delete a blog (soft delete)',
    description:
      'Soft deletes a blog post by setting isDeleted to true. Blog can be restored later.',
  })
  @ApiParam({ name: 'id', description: 'Blog MongoDB ObjectId' })
  @ApiResponse({
    status: 200,
    description: 'Blog deleted successfully',
    schema: {
      example: {
        message: 'Blog deleted successfully',
        id: '507f1f77bcf86cd799439011',
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Invalid blog ID format' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Blog not found' })
  async deleteBlog(@Param('id') id: string) {
    return await this.blogService.delete(id);
  }

  /**
   * Restore a soft-deleted blog
   * PATCH /blogs/:id/restore
   */
  @Patch(':id/restore')
  @ApiOperation({
    summary: 'Restore a deleted blog',
    description:
      'Restores a soft-deleted blog post by setting isDeleted to false.',
  })
  @ApiParam({ name: 'id', description: 'Blog MongoDB ObjectId' })
  @ApiResponse({
    status: 200,
    description: 'Blog restored successfully',
    schema: {
      example: {
        message: 'Blog restored successfully',
        data: {
          _id: '507f1f77bcf86cd799439011',
          title: 'Introduction to NestJS',
          isDeleted: false,
        },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Invalid blog ID format' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Deleted blog not found' })
  async restoreBlog(@Param('id') id: string) {
    const blog = await this.blogService.restore(id);
    return {
      message: 'Blog restored successfully',
      data: blog,
    };
  }
}
