import { Types } from 'mongoose';
import { RoleEnum } from '../enum';

export interface IAuditLogs {
  actorId: Types.ObjectId;
  actorName: string;
  actorRole: RoleEnum;
  action: string;
  module: string;
  entityType: string;
  entityId: Types.ObjectId;
  after: Record<string, string>;
  before: Record<string, string>;
  resone?: string;
  cashSessionId?: Types.ObjectId;
  createdAt: Date;
}
