/**
 * Blog Service
 *
 * Business logic layer for Blog CRUD operations.
 * Handles data validation, transformation, and database operations.
 */

import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types, FilterQuery } from 'mongoose';
import { Blog } from './schemas/blog.schema';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';
import { QueryBlogDto, BlogSortByField, SortOrder } from './dto/query-blog.dto';

/**
 * Helper function to remove Vietnamese tones for search
 * Enables searching without accent marks
 */
function removeVietnameseTones(str: string): string {
  str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, 'a');
  str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, 'e');
  str = str.replace(/ì|í|ị|ỉ|ĩ/g, 'i');
  str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, 'o');
  str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, 'u');
  str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, 'y');
  str = str.replace(/đ/g, 'd');
  str = str.replace(/À|Á|Ạ|Ả|Ã|Â|Ầ|Ấ|Ậ|Ẩ|Ẫ|Ă|Ằ|Ắ|Ặ|Ẳ|Ẵ/g, 'A');
  str = str.replace(/È|É|Ẹ|Ẻ|Ẽ|Ê|Ề|Ế|Ệ|Ể|Ễ/g, 'E');
  str = str.replace(/Ì|Í|Ị|Ỉ|Ĩ/g, 'I');
  str = str.replace(/Ò|Ó|Ọ|Ỏ|Õ|Ô|Ồ|Ố|Ộ|Ổ|Ỗ|Ơ|Ờ|Ớ|Ợ|Ở|Ỡ/g, 'O');
  str = str.replace(/Ù|Ú|Ụ|Ủ|Ũ|Ư|Ừ|Ứ|Ự|Ử|Ữ/g, 'U');
  str = str.replace(/Ỳ|Ý|Ỵ|Ỷ|Ỹ/g, 'Y');
  str = str.replace(/Đ/g, 'D');
  return str;
}

/**
 * Generate URL-friendly slug from blog title
 * @param title - Blog title to convert
 * @returns URL-safe slug string
 */
function generateSlug(title: string): string {
  return removeVietnameseTones(title)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/[\s_-]+/g, '-') // Replace spaces with hyphens
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
}

@Injectable()
export class BlogService {
  constructor(
    @InjectModel(Blog.name) private readonly blogModel: Model<Blog>,
  ) {}

  /**
   * Create a new blog
   * @param createBlogDto - Blog data
   * @returns Created blog
   * @throws BadRequestException if validation fails
   * @throws ConflictException if slug already exists
   */
  async create(createBlogDto: CreateBlogDto): Promise<Blog> {
    try {
      // Generate slug if not provided
      let slug = createBlogDto.slug;
      if (!slug) {
        slug = generateSlug(createBlogDto.title);
      }

      // Check if slug already exists and make it unique
      let slugExists = await this.blogModel.findOne({ slug, isDeleted: false });
      let slugCounter = 1;
      const originalSlug = slug;
      while (slugExists) {
        slug = `${originalSlug}-${slugCounter}`;
        slugExists = await this.blogModel.findOne({ slug, isDeleted: false });
        slugCounter++;
      }

      // Prepare blog data
      const blogData = {
        ...createBlogDto,
        slug,
      };

      // Create and save the blog
      const newBlog = new this.blogModel(blogData);
      const savedBlog = await newBlog.save();

      return savedBlog;
    } catch (error) {
      // Re-throw known exceptions
      if (
        error instanceof BadRequestException ||
        error instanceof ConflictException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }

      // Handle MongoDB duplicate key error
      if (error.code === 11000) {
        const field = Object.keys(error.keyPattern)[0];
        throw new ConflictException(`${field} already exists`);
      }

      throw new BadRequestException('Failed to create blog');
    }
  }

  /**
   * Find all blogs with filtering, pagination, and sorting
   * @param queryDto - Query parameters
   * @returns Paginated blog list with metadata
   */
  async findAll(queryDto: QueryBlogDto): Promise<{
    data: Blog[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
      hasNextPage: boolean;
      hasPrevPage: boolean;
    };
  }> {
    // Parse pagination
    const isGetAll = queryDto.page === 'all';
    const page = isGetAll ? 1 : parseInt(queryDto.page || '1', 10) || 1;
    const limit = isGetAll ? Number.MAX_SAFE_INTEGER : queryDto.limit || 10;
    const skip = (page - 1) * limit;

    // Build filter query
    const filter: FilterQuery<Blog> = {
      isDeleted: false, // Always exclude soft-deleted blogs
    };

    // Filter by publication status
    if (queryDto.isPublished !== undefined) {
      filter.isPublished = queryDto.isPublished;
    }

    // Build sort options
    const sortBy = queryDto.sortBy || BlogSortByField.CREATED_AT;
    const sortOrder = queryDto.sortOrder === SortOrder.ASC ? 1 : -1;
    const sortOptions: Record<string, 1 | -1> = { [sortBy]: sortOrder };

    // Handle search with Vietnamese tone removal
    if (queryDto.search && queryDto.search.trim()) {
      const searchTerm = queryDto.search.trim().toLowerCase();
      const normalizedSearch = removeVietnameseTones(searchTerm);

      // Get all matching documents for search
      const allBlogs = await this.blogModel
        .find(filter)
        .sort(sortOptions)
        .exec();

      // Filter in application layer for better Vietnamese search support
      const filteredBlogs = allBlogs.filter((blog) => {
        const titleLower = blog.title.toLowerCase();
        const titleNormalized = removeVietnameseTones(titleLower);

        // Check if search term matches title
        return (
          titleLower.includes(searchTerm) ||
          titleNormalized.includes(normalizedSearch)
        );
      });

      const total = filteredBlogs.length;

      // Apply pagination
      if (isGetAll) {
        return {
          data: filteredBlogs,
          pagination: {
            total,
            page: 1,
            limit: total,
            totalPages: 1,
            hasNextPage: false,
            hasPrevPage: false,
          },
        };
      }

      const totalPages = Math.ceil(total / limit);
      const data = filteredBlogs.slice(skip, skip + limit);

      return {
        data,
        pagination: {
          total,
          page,
          limit,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        },
      };
    }

    // No search - use standard MongoDB query with pagination
    const total = await this.blogModel.countDocuments(filter);

    if (isGetAll) {
      const data = await this.blogModel.find(filter).sort(sortOptions).exec();

      return {
        data,
        pagination: {
          total: data.length,
          page: 1,
          limit: data.length,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        },
      };
    }

    const data = await this.blogModel
      .find(filter)
      .sort(sortOptions)
      .skip(skip)
      .limit(limit)
      .exec();

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  /**
   * Find a single blog by ID
   * @param id - Blog ID
   * @returns Blog document
   * @throws NotFoundException if blog not found
   * @throws BadRequestException if ID format is invalid
   */
  async findById(id: string): Promise<Blog> {
    // Validate ObjectId format
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid blog ID format');
    }

    const blog = await this.blogModel.findOne({
      _id: id,
      isDeleted: false,
    });

    if (!blog) {
      throw new NotFoundException('Blog not found');
    }

    return blog;
  }

  /**
   * Find a single blog by slug
   * @param slug - Blog slug
   * @returns Blog document
   * @throws NotFoundException if blog not found
   */
  async findBySlug(slug: string): Promise<Blog> {
    const blog = await this.blogModel.findOne({
      slug,
      isDeleted: false,
    });

    if (!blog) {
      throw new NotFoundException('Blog not found');
    }

    return blog;
  }

  /**
   * Update an existing blog
   * @param id - Blog ID
   * @param updateBlogDto - Fields to update
   * @returns Updated blog
   * @throws NotFoundException if blog not found
   * @throws BadRequestException if validation fails
   */
  async update(id: string, updateBlogDto: UpdateBlogDto): Promise<Blog> {
    // Validate ObjectId format
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid blog ID format');
    }

    try {
      const blog = await this.blogModel.findOne({
        _id: id,
        isDeleted: false,
      });

      if (!blog) {
        throw new NotFoundException('Blog not found');
      }

      // Handle slug update
      if (updateBlogDto.slug && updateBlogDto.slug !== blog.slug) {
        const existingSlug = await this.blogModel.findOne({
          slug: updateBlogDto.slug,
          _id: { $ne: id },
          isDeleted: false,
        });

        if (existingSlug) {
          throw new ConflictException(
            `Slug "${updateBlogDto.slug}" already exists`,
          );
        }
      }

      // Auto-generate slug if title is updated and slug is not provided
      if (updateBlogDto.title && !updateBlogDto.slug) {
        let newSlug = generateSlug(updateBlogDto.title);
        let slugExists = await this.blogModel.findOne({
          slug: newSlug,
          _id: { $ne: id },
          isDeleted: false,
        });

        let slugCounter = 1;
        const originalSlug = newSlug;
        while (slugExists) {
          newSlug = `${originalSlug}-${slugCounter}`;
          slugExists = await this.blogModel.findOne({
            slug: newSlug,
            _id: { $ne: id },
            isDeleted: false,
          });
          slugCounter++;
        }
        updateBlogDto.slug = newSlug;
      }

      // Update fields
      Object.assign(blog, updateBlogDto);
      const updatedBlog = await blog.save();

      return updatedBlog;
    } catch (error) {
      if (
        error instanceof BadRequestException ||
        error instanceof ConflictException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }

      // Handle MongoDB duplicate key error
      if (error.code === 11000) {
        const field = Object.keys(error.keyPattern)[0];
        throw new ConflictException(`${field} already exists`);
      }

      throw new BadRequestException('Failed to update blog');
    }
  }

  /**
   * Soft delete a blog
   * @param id - Blog ID
   * @returns Success message and deleted blog ID
   * @throws NotFoundException if blog not found
   * @throws BadRequestException if ID format is invalid
   */
  async delete(id: string): Promise<{ message: string; id: string }> {
    // Validate ObjectId format
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid blog ID format');
    }

    const blog = await this.blogModel.findOne({
      _id: id,
      isDeleted: false,
    });

    if (!blog) {
      throw new NotFoundException('Blog not found');
    }

    // Soft delete - set isDeleted flag
    blog.isDeleted = true;
    await blog.save();

    return {
      message: 'Blog deleted successfully',
      id,
    };
  }

  /**
   * Restore a soft-deleted blog
   * @param id - Blog ID
   * @returns Restored blog
   * @throws NotFoundException if blog not found
   */
  async restore(id: string): Promise<Blog> {
    // Validate ObjectId format
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid blog ID format');
    }

    const blog = await this.blogModel.findOne({
      _id: id,
      isDeleted: true,
    });

    if (!blog) {
      throw new NotFoundException('Deleted blog not found');
    }

    blog.isDeleted = false;
    return await blog.save();
  }

  /**
   * Permanently delete a blog (admin only)
   * @param id - Blog ID
   * @returns Success message
   * @throws NotFoundException if blog not found
   */
  async hardDelete(id: string): Promise<{ message: string; id: string }> {
    // Validate ObjectId format
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid blog ID format');
    }

    const result = await this.blogModel.findByIdAndDelete(id);

    if (!result) {
      throw new NotFoundException('Blog not found');
    }

    return {
      message: 'Blog permanently deleted',
      id,
    };
  }
}
