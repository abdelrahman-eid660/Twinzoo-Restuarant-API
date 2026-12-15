/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
import { Injectable } from '@nestjs/common';
import {
  DeleteResult,
  HydratedDocument,
  Model,
  MongooseBaseQueryOptions,
  MongooseUpdateQueryOptions,
  QueryFilter,
  QueryOptions,
  Types,
  UpdateQuery,
  UpdateWithAggregationPipeline,
  UpdateWriteOpResult,
} from 'mongoose';
import { AppendOnlyRepository } from './append-only.repository';

/**
 * Adds updates on top of the append-only API.
 * Delete and bulk operations are protected: a concrete repository must
 * expose them deliberately, with its own name and a locked-down filter.
 */
@Injectable()
export abstract class BaseRepository<
  TRawDocument,
> extends AppendOnlyRepository<TRawDocument> {
  // ---------- Update ----------
  // The filter is required: no default `{}` that could touch every document.

  async updateOne({
    filter,
    update,
    options,
  }: {
    filter: QueryFilter<TRawDocument>;
    update: UpdateQuery<TRawDocument> | UpdateWithAggregationPipeline;
    options?: MongooseUpdateQueryOptions<TRawDocument> | null;
  }): Promise<UpdateWriteOpResult> {
    if (Array.isArray(update)) {
      return await this.model.updateOne(filter, update, {
        ...options,
        updatePipeline: true,
      });
    }
    return await this.model.updateOne(filter, update, options);
  }

  async updateMany({
    filter,
    update,
    options,
  }: {
    filter: QueryFilter<TRawDocument>;
    update: UpdateQuery<TRawDocument> | UpdateWithAggregationPipeline;
    options?: MongooseUpdateQueryOptions<TRawDocument> | null;
  }): Promise<UpdateWriteOpResult> {
    if (Array.isArray(update)) {
      return await this.model.updateMany(filter, update, {
        ...options,
        updatePipeline: true,
      });
    }
    return await this.model.updateMany(filter, update, options);
  }

  async findOneAndUpdate({
    filter,
    update,
    options = {},
  }: {
    filter: QueryFilter<TRawDocument>;
    update: UpdateQuery<TRawDocument>;
    options?: QueryOptions<TRawDocument> & {
      returnDocument?: 'before' | 'after';
    };
  }): Promise<HydratedDocument<TRawDocument> | null> {
    return await this.model.findOneAndUpdate(filter, update, {
      returnDocument: 'after',
      ...options,
    });
  }

  async findByIdAndUpdate({
    _id,
    update,
    options,
  }: {
    _id: Types.ObjectId;
    update: UpdateQuery<TRawDocument>;
    options?: QueryOptions<TRawDocument> & {
      returnDocument?: 'before' | 'after';
    };
  }): Promise<HydratedDocument<TRawDocument> | null> {
    return await this.findOneAndUpdate({
      filter: { _id } as QueryFilter<TRawDocument>,
      update,
      options,
    });
  }

  // ---------- Protected: not callable from services ----------
  // A concrete repository that truly needs one of these exposes it
  // explicitly. Never expose them on ledger repositories.

  protected async deleteOne({
    filter,
    options,
  }: {
    filter: QueryFilter<TRawDocument>;
    options?: MongooseBaseQueryOptions<TRawDocument>;
  }): Promise<DeleteResult> {
    return await this.model.deleteOne(filter, options);
  }

  protected async deleteMany({
    filter,
    options,
  }: {
    filter: QueryFilter<TRawDocument>;
    options?: MongooseBaseQueryOptions<TRawDocument> | null;
  }): Promise<DeleteResult> {
    return await this.model.deleteMany(filter, options);
  }

  protected async findOneAndDelete({
    filter,
    options,
  }: {
    filter: QueryFilter<TRawDocument>;
    options?: QueryOptions<TRawDocument>;
  }): Promise<HydratedDocument<TRawDocument> | null> {
    return await this.model.findOneAndDelete(filter, options);
  }

  protected async bulkWrite(
    writes: Parameters<Model<TRawDocument>['bulkWrite']>[0],
    options?: Parameters<Model<TRawDocument>['bulkWrite']>[1],
  ): ReturnType<Model<TRawDocument>['bulkWrite']> {
    return await this.model.bulkWrite(writes, options);
  }
}