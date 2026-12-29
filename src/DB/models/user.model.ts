import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Types , HydratedDocument} from "mongoose";
import { GenderEnum , PermissionEnum, RoleEnum, RolePermissions } from "src/common/enum";
import { IUser } from "src/common/interface/user.interface";
@Schema({ _id: false })
export class MediaAsset {
  @Prop({ type: String, required: true })
  public_id!: string;

  @Prop({ type: String, required: true })
  secure_url!: string;
}
export const MediaAssetSchema = SchemaFactory.createForClass(MediaAsset);

export type HUserDocument = HydratedDocument<IUser>
@Schema({timestamps : true , optimisticConcurrency : true})
export class User implements IUser {
  @Prop({ type: String, required: true , trim : true})
  userName!: string;
  @Prop({ type: String, unique: true, index: true , trim : true})
  loginName?: string;
  @Prop({ type: String, required: true, unique: true, index: true , trim : true})
  email!: string;
  @Prop({type: String,index: true,required : true})
  password!: string;
  @Prop({type: Boolean , default : true})
  mustChangePassword!: boolean;
  @Prop({ type: String , trim : true})
  phone?: string;
  @Prop({ type: MediaAssetSchema})
  profileImage?: {public_id : string , secure_url : string};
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
  @Prop({ type: Date })
  confirmedAt?: Date;
  @Prop({ type: [String], enum: PermissionEnum, default: RolePermissions[RoleEnum.CLEANER], index: true })
  permissions!: PermissionEnum[];
  @Prop({ ref: 'User', index: true })
  createdBy?: Types.ObjectId;
  @Prop({ ref: 'User', index: true })
  updatedBy?: Types.ObjectId;
}

export const UserSchema = SchemaFactory.createForClass(User);
export const userModel = MongooseModule.forFeature([{name : User.name , schema : UserSchema}])