import { Model, Document } from "mongoose";

/**
 * Options for pagination
 */
export interface PaginationOptions {
  /** Current page number (1-based) */
  page?: number;
  /** Number of items per page */
  limit?: number;
  /** Field to sort by */
  sortBy?: string;
  /** Sort order */
  sortOrder?: 'asc' | 'desc';
}

/**
 * Result of a paginated query
 */
export interface PaginationResult<T> {
  
  /** Array of paginated data */
  data: T[];
  /** Pagination metadata */
  pagination: {
    /** Total number of items matching the query */
    total: number;
    /** Current page number */
    page: number;
    /** Number of items per page */
    limit: number;
    /** Total number of pages */
    totalPages: number;
    /** Whether there are more pages after the current one */
    hasNextPage: boolean;
    /** Whether there are pages before the current one */
    hasPrevPage: boolean;
  };
}

/**
 * Paginate a Mongoose query
 * 
 * @param model Mongoose model to query
 * @param query Mongoose filter query
 * @param options Pagination options
 * @returns Promise with paginated results and metadata
 * 
 * @example
 * ```typescript
 * const result = await paginate(User, { isActive: true }, { page: 1, limit: 10 });
 * // result.data contains the paginated documents
 * // result.pagination contains metadata
 * ```
 */
export const paginate = async <T extends Document>(
  model: Model<T>,
  query: Record<string, any> = {},
  options: PaginationOptions = {}
): Promise<PaginationResult<T>> => {
  // Set default values
  const page = options.page || 1;
  const limit = options.limit || 10;
  const skip = (page - 1) * limit;
  
  // Sorting
  const sort: Record<string, 1 | -1> = {};
  if (options.sortBy) {
    sort[options.sortBy] = options.sortOrder === 'desc' ? -1 : 1;
  } else {
    sort.createdAt = -1; // Default: sort by creation date, newest first
  }

  try {
    // Get total count
    const total = await model.countDocuments(query);
    
    // Get paginated data
    const data = await model.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean();

    // Calculate pagination info
    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    return {
      data: data as T[],
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage,
        hasPrevPage
      }
    };
  } catch (error) {
    console.error('Pagination error:', error);
    throw error;
  }
};

import { APP_CONFIG } from "../config/constants";

/**
 * Convert HTTP query parameters to pagination options
 * 
 * @param query Express request query object
 * @returns Pagination options with defaults
 * 
 * @example
 * ```typescript
 * // For request: /api/users?page=2&limit=20&sortBy=name&sortOrder=asc
 * const options = getPaginationOptionsFromQuery(req.query);
 * // returns: { page: 2, limit: 20, sortBy: 'name', sortOrder: 'asc' }
 * ```
 */
export const getPaginationOptionsFromQuery = (query: Record<string, any>): PaginationOptions => {
  return {
    page: query.page ? parseInt(query.page as string) : APP_CONFIG.DEFAULT_PAGINATION.PAGE,
    limit: query.limit ? parseInt(query.limit as string) : APP_CONFIG.DEFAULT_PAGINATION.LIMIT,
    sortBy: query.sortBy as string,
    sortOrder: query.sortOrder as 'asc' | 'desc'
  };
};