import { Types } from 'mongoose';
import { GenderEnum, PermissionEnum, RoleEnum } from '../enum';
export interface IUser {
  email: string;
  password: string;
  mustChangePassword : boolean;
  userName: string;
  loginName? : string;
  profileImage? : {public_id : string , secure_url : string}
  phone?: string;
  DOB?: Date;
  lastLoginAt? : Date
  gender?: GenderEnum;
  role: RoleEnum;
  createdAt: Date;
  updatedAt: Date;
  passwordChangedAt?: Date;
  isActive? : boolean
  confirmedAt? : Date
  permissions? : PermissionEnum[]
  createdBy? : Types.ObjectId
  updatedBy? : Types.ObjectId
}
