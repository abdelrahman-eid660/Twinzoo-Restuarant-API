/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
import { Injectable } from '@nestjs/common';
import {
  AggregateOptions,
  AnyKeys,
  CreateOptions,
  FlattenMaps,
  HydratedDocument,
  Model,
  PipelineStage,
  PopulateOptions,
  ProjectionType,
  QueryFilter,
  QueryOptions,
  Types,
} from 'mongoose';
import { IPagination } from 'src/common/interface';

const DEFAULT_PAGE_SIZE = 5;
const MAX_PAGE_SIZE = 100;

/**
 * Create + read only. No update, no delete.
 * Use it for ledger collections (stock movements, cash transactions,
 * owner ledger entries, audit logs, ...) so that rewriting history is
 * impossible at the type level.
 */
@Injectable()
export abstract class AppendOnlyRepository<TRawDocument> {
  constructor(protected readonly model: Model<TRawDocument>) {}

  // ---------- Create ----------

  // Always uses the array form: it is the only form that accepts a session.
  async createOne({
    data,
    options,
  }: {
    data: AnyKeys<TRawDocument>;
    options?: CreateOptions;
  }): Promise<HydratedDocument<TRawDocument>> {
    const [doc] = await this.model.create([data] as any, options);
    return doc as HydratedDocument<TRawDocument>;
  }

  async createMany({
    data,
    options,
  }: {
    data: AnyKeys<TRawDocument>[];
    options?: CreateOptions;
  }): Promise<HydratedDocument<TRawDocument>[]> {
    const docs = await this.model.create(data as any[], options);
    return docs as unknown as HydratedDocument<TRawDocument>[];
  }

  // ---------- Read ----------
  // Every read accepts options.session, so it can run inside a transaction.

  async find({
    filter,
    projection,
    options,
  }: {
    filter?: QueryFilter<TRawDocument>;
    projection?: ProjectionType<TRawDocument>;
    options?: QueryOptions;
  }): Promise<HydratedDocument<TRawDocument>[]> {
    return await this.model.find(filter ?? {}, projection, options);
  }

  async findOne(args: {
    filter: QueryFilter<TRawDocument>;
    projection?: ProjectionType<TRawDocument> | null;
    options?: QueryOptions<TRawDocument> & {
      lean?: false;
      populate?: PopulateOptions[];
    };
  }): Promise<HydratedDocument<TRawDocument> | null>;
  async findOne(args: {
    filter: QueryFilter<TRawDocument>;
    projection?: ProjectionType<TRawDocument> | null;
    options?: QueryOptions<TRawDocument> & {
      lean: true;
      populate?: PopulateOptions[];
    };
  }): Promise<FlattenMaps<TRawDocument> | null>;
  async findOne({
    filter,
    projection,
    options,
  }: {
    filter: QueryFilter<TRawDocument>;
    projection?: ProjectionType<TRawDocument> | null;
    options?: QueryOptions<TRawDocument>;
  }): Promise<
    HydratedDocument<TRawDocument> | FlattenMaps<TRawDocument> | null
  > {
    const { lean, populate, ...queryOptions } = options ?? {};
    const query = this.model.findOne(filter, projection, queryOptions);
    if (lean) query.lean(lean);
    if (populate) query.populate(populate as PopulateOptions[]);
    return await query.exec();
  }

  // Delegates to findOne so the session and all options are honoured.
  async findById(args: {
    _id: Types.ObjectId;
    projection?: ProjectionType<TRawDocument> | null;
    options?: QueryOptions<TRawDocument> & {
      lean?: false;
      populate?: PopulateOptions[];
    };
  }): Promise<HydratedDocument<TRawDocument> | null>;
  async findById(args: {
    _id: Types.ObjectId;
    projection?: ProjectionType<TRawDocument> | null;
    options?: QueryOptions<TRawDocument> & {
      lean: true;
      populate?: PopulateOptions[];
    };
  }): Promise<FlattenMaps<TRawDocument> | null>;
  async findById({
    _id,
    projection,
    options,
  }: {
    _id: Types.ObjectId;
    projection?: ProjectionType<TRawDocument> | null;
    options?: QueryOptions<TRawDocument>;
  }): Promise<
    HydratedDocument<TRawDocument> | FlattenMaps<TRawDocument> | null
  > {
    return await this.findOne({
      filter: { _id } as QueryFilter<TRawDocument>,
      projection,
      options,
    } as any);
  }

  async countDocuments({
    filter,
    options,
  }: {
    filter?: QueryFilter<TRawDocument>;
    options?: Parameters<Model<TRawDocument>['countDocuments']>[1];
  }): Promise<number> {
    return await this.model.countDocuments(filter ?? {}, options).exec();
  }

  async paginate({
    filter,
    projection,
    options = {},
    page = 1,
    limit = DEFAULT_PAGE_SIZE,
    sort,
  }: {
    filter?: QueryFilter<TRawDocument>;
    projection?: ProjectionType<TRawDocument>;
    options?: QueryOptions;
    page?: number;
    limit?: number;
    sort?: any;
  }): Promise<IPagination<TRawDocument>> {
    const numericPage =
      Number.isFinite(Number(page)) && Number(page) > 0
        ? Math.floor(Number(page))
        : 1;
    const numericLimit =
      Number.isFinite(Number(limit)) && Number(limit) > 0
        ? Math.min(Math.floor(Number(limit)), MAX_PAGE_SIZE)
        : DEFAULT_PAGE_SIZE;

    const skip = (numericPage - 1) * numericLimit;
    const queryFilter = filter ?? {};

    // Sequential on purpose: operations inside one transaction session
    // cannot run in parallel.
    const totalDocs = await this.model.countDocuments(queryFilter, {
      session: options.session ?? undefined,
    });
    const totalPages = Math.ceil(totalDocs / numericLimit);

    const docs = await this.model.find(queryFilter, projection, {
      ...options,
      skip,
      limit: numericLimit,
      ...(sort !== undefined ? { sort } : {}),
    });

    return {
      docs,
      pagination: {
        currentPage: numericPage,
        limit: numericLimit,
        totalDocs,
        totalPages,
        hasNextPage: numericPage < totalPages,
        hasPreviousPage: numericPage > 1,
      },
    };
  }

  // Note: aggregate bypasses schema middleware. Any "deletedAt" filtering
  // must be added to the pipeline manually.
  async aggregate(pipeline: PipelineStage[], options?: AggregateOptions) {
    return await this.model.aggregate(pipeline, options);
  }
}
