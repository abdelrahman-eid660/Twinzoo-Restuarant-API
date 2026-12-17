import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { GenderEnum , RoleEnum } from "src/common/enum";
import { IUser } from "src/common/interface/user.interface";
import {ConfigModule , ConfigService} from '@nestjs/config'
import { SecurityModule } from "src/common/service/security/security.module";
import { SecurityService } from "src/common/service/security/security.service";

@Schema({timestamps : true , optimisticConcurrency : true})
export class User implements IUser {
  @Prop({ type: String, required: true , trim : true})
  userName!: string;
  @Prop({ type: String, required: true, unique: true, index: true , trim : true})
  email!: string;
  @Prop({type: String,index: true,required : true , select : false})
  password!: string;
  @Prop({ type: String , trim : true})
  phone?: string;
  @Prop({ type: String })
  profileImage?: string;
  @Prop({ type: Date })
  DOB?: Date;
  @Prop({ type: String, enum: GenderEnum, default: GenderEnum.MALE })
  gender!: GenderEnum;
  @Prop({ type: String, enum: RoleEnum, default: RoleEnum.OWNER, index: true , required : true  })
  role!: RoleEnum;
  @Prop({ type: Date })
  lastLoginAt?: Date;
  @Prop({ type: Date })
  passwordChangedAt?: Date;
  @Prop({ type: Boolean , default : true })
  isActive?: boolean;
  @Prop({ type: Date, index: true })
  createdAt!: Date;
  @Prop({ type: Date })
  updatedAt!: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);
export const userModel = MongooseModule.forFeature([{name : User.name , schema : UserSchema}])