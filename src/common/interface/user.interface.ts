import { GenderEnum, RoleEnum } from '../enum';
export interface IUser {
  email: string;
  password: string;
  userName: string;
  profileImage? : string
  phone?: string;
  DOB?: Date;
  lastLoginAt? : Date
  gender: GenderEnum;
  role: RoleEnum;
  createdAt: Date;
  updatedAt: Date;
  passwordChangedAt?: Date;
  isActive? : boolean
}
