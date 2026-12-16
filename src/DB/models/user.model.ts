/* eslint-disable @typescript-eslint/no-unsafe-enum-comparison */
import { MongooseModule, Prop, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { GenderEnum , RoleEnum } from "src/common/enum";
import { IUser } from "src/common/interface/user.interface";
import {ConfigModule , ConfigService} from '@nestjs/config'
import { SecurityModule } from "src/common/service/security/security.module";
import { SecurityService } from "src/common/service/security/security.service";
export type HUserDocument = HydratedDocument<IUser>

export class User implements IUser {
  @Prop({ type: String, required: true })
  userName!: string;
  @Prop({ type: String, required: true, unique: true, index: true })
  email!: string;
  @Prop({type: String,index: true,required : true})
  password!: string;
  @Prop({ type: String})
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
export const userModel = MongooseModule.forFeatureAsync([
    {
        name : User.name,
        imports: [ConfigModule,SecurityModule],
        useFactory:(configService : ConfigService , securityService: SecurityService)=> {
            UserSchema.pre('save', async function () {
              if (this.isModified('password')) {
                this.password = await securityService.generateHsh(this.password);
              }
              if (this.phone && this.isModified('phone')) {
                this.phone = await securityService.generatEncryption(this.phone);
              }
            });
            UserSchema.pre('aggregate', function () {
              const opts = this.options || {};
              if (opts.allowDeleted === false) {
                this.pipeline().unshift({
                  $match: { deletedAt: { $exists: false } },
                });
              }
            });
            return UserSchema;
        },
        inject:[ConfigService , SecurityService]
    }
])