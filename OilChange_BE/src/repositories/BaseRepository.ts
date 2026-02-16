/**
 * Generic base repository implementing common CRUD operations.
 * All entity-specific repositories extend this class,
 * inheriting pagination, search, and standard CRUD for free.
 *
 * Design Pattern: Repository Pattern with Generics
 * Principle: DRY – all boilerplate CRUD lives here once.
 */
import { Document, Model, FilterQuery, UpdateQuery, PipelineStage } from 'mongoose';
import { DEFAULT_PAGE, DEFAULT_LIMIT } from '../utils/constants';

export interface PaginationOptions {
  page?: number;
  limit?: number;
  sort?: Record<string, 1 | -1>;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export class BaseRepository<T extends Document> {
  constructor(protected readonly model: Model<T>) {}

  /** Create a new document */
  async create(data: Partial<T>): Promise<T> {
    return this.model.create(data);
  }

  /** Find a single document by ID */
  async findById(id: string): Promise<T | null> {
    return this.model.findById(id).exec();
  }

  /** Find a single document matching a filter */
  async findOne(filter: FilterQuery<T>): Promise<T | null> {
    return this.model.findOne(filter).exec();
  }

  /** Find all documents matching a filter */
  async findAll(filter: FilterQuery<T> = {}): Promise<T[]> {
    return this.model.find(filter).exec();
  }

  /** Paginated find with optional sorting */
  async findPaginated(
    filter: FilterQuery<T> = {},
    options: PaginationOptions = {},
  ): Promise<PaginatedResult<T>> {
    const page = options.page ?? DEFAULT_PAGE;
    const limit = options.limit ?? DEFAULT_LIMIT;
    const sort = options.sort ?? { createdAt: -1 as const };
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.model.find(filter).sort(sort).skip(skip).limit(limit).exec(),
      this.model.countDocuments(filter).exec(),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /** Update a document by its MongoDB _id */
  async updateById(id: string, update: UpdateQuery<T>): Promise<T | null> {
    return this.model.findByIdAndUpdate(id, update, { new: true, runValidators: true }).exec();
  }

  /** Delete a document by its MongoDB _id */
  async deleteById(id: string): Promise<T | null> {
    return this.model.findByIdAndDelete(id).exec();
  }

  /** Count documents matching a filter */
  async count(filter: FilterQuery<T> = {}): Promise<number> {
    return this.model.countDocuments(filter).exec();
  }

  /** Aggregate pipeline execution (for complex queries) */
  async aggregate<R>(pipeline: PipelineStage[]): Promise<R[]> {
    return this.model.aggregate(pipeline).exec();
  }

  /**
   * Builds a regex-based search filter for the given fields.
   * Enables case-insensitive partial matching across multiple columns.
   */
  protected buildSearchFilter(search: string, fields: string[]): FilterQuery<T> {
    if (!search || !search.trim()) return {};
    const regex = new RegExp(search.trim(), 'i');
    return { $or: fields.map((f) => ({ [f]: regex })) } as FilterQuery<T>;
  }
}
