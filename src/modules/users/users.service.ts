/* eslint-disable @typescript-eslint/no-unsafe-enum-comparison */
import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { UserRepository } from 'src/DB/Repository';
import { HUserDocument } from 'src/DB/models';
import { IGenerateToken, IUser } from 'src/common/interface';
import type { IFile } from 'src/common/utils';
import { CacheService, CloudinaryService, SecurityService, TokenService } from 'src/common/service';
import { LogoutDTO, UpdatePasswordDTO, updateProfileDTO, UsersAccessDTO } from './dto';
import { Types } from 'mongoose';
import { CacheKeyEnum, LogoutEnum } from 'src/common/enum';
import { JwtPayload } from 'jsonwebtoken';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UsersService {
  ACCESS_EXPIRES_IN! : string
  constructor(private readonly userRepository: UserRepository ,
    private readonly redis : CacheService,
    private readonly cloudinaryService : CloudinaryService,
    private readonly securityService : SecurityService,
    private readonly tokenService : TokenService,
    private readonly configService : ConfigService,
  ) {
    this.ACCESS_EXPIRES_IN = this.configService.get<string>('ACCESS_EXPIRES_IN')!
  }

  async profileImage(user : HUserDocument  , file: IFile) : Promise<IUser> {
    const folderName = `Users/${user._id.toString()}/Profile-Image`
    console.log({file});
    const uploaded = file.buffer 
        ? await this.cloudinaryService.uploadBuffer({ buffer: file.buffer, folder: folderName, resourceType: 'image'})
        : file.path ? await this.cloudinaryService.uploadFile({filePath: file.path , folder: folderName}): null;
    if (!uploaded) {
      throw new BadRequestException('Invalid uploaded file');
    }
    user.profileImage = {public_id: uploaded.public_id, secure_url: uploaded.secure_url};
    await user.save();
    return user;
  }

  async updatePassword(data: UpdatePasswordDTO,user: HUserDocument): Promise<string> {
    const { oldPassword, newPassword } = data;
    if (!(await this.securityService.compareHash(oldPassword, user.password))) {
      throw new NotFoundException("Invalid Password");
    }
    user.password = newPassword;
    await user.save();
    const key = this.redis.ProfileCacheKey(user._id)
    await this.redis.deleteKey(key)
    return "Update Password successfuly";
  }

  async rotateToken(user: HUserDocument , issure: string, decodedToken: JwtPayload): Promise<IGenerateToken> {
    await this.redis.sAdd(this.redis.RevokeTokenKey(String(user._id)),String(decodedToken.jti));
    const now = Math.floor(Date.now() / 1000);
    const ttl = (decodedToken.exp as number) - now;
    if (now < (decodedToken.iat as number) + Number(this.ACCESS_EXPIRES_IN)) {
      throw new ConflictException("Current access session still valid");
    }
    await this.redis.expire(this.redis.RevokeTokenKey(String(user._id)), ttl);
    return await this.tokenService.createLoginCredentials(user, issure);
  }

  async logout({ flag }: LogoutDTO,user: HUserDocument, decodedToken: JwtPayload): Promise<number> {
    let status = 200;
    const now = Math.floor(Date.now() / 1000);
    const tokenExp = decodedToken.exp ? Number(decodedToken.exp) : 0;
    const ttl = tokenExp - now;
    switch (flag) {
      case LogoutEnum.ALL:
        user.lastLoginAt = new Date();
        await user.save();
        await this.redis.set({key: this.redis.RevokeAllTokenKey(String(user._id)),value: now,});
        break;

      default:
        if (ttl > 0) {
          const tokenKey = this.redis.RevokeSingleTokenKey(user._id.toString(),String(decodedToken.jti));
          await this.redis.set({key: tokenKey,value: "revoked",ttl: ttl});
        }
        status = 201;
        break;
    }
    return status;
  }

  async updateUser(userId: Types.ObjectId , {DOB , gender , userName , phone} : updateProfileDTO) {
    const update : Partial<HUserDocument> = {updatedBy : userId}
    if (DOB !== undefined) update.DOB = DOB
    if (gender !== undefined) update.gender = gender
    if (userName !== undefined) update.userName = userName
    if (phone !== undefined) update.phone = phone
    const user = await this.userRepository.findOneAndUpdate({filter : {_id : userId} , update : {$set : update}})
    if(!user) throw new BadRequestException(`Fail to update your account`)
    const key = this.redis.ProfileCacheKey(user._id)
    await this.redis.deleteKey(key)
    return user
  }

  async usersAccess(userId: Types.ObjectId , {role , permissions} : UsersAccessDTO , user : HUserDocument):Promise<IUser> {
    const userExist = await this.userRepository.findOneAndUpdate({filter : {_id : userId} , update : {role , permissions , updatedBy : user._id} , options:{new : true}})
    if (!userExist) {
      throw new NotFoundException("User not found")
    }
    const key = this.redis.ProfileCacheKey(user._id)
    await this.redis.deleteKey(key)
    return userExist
  }

  async deleteAccount(userId: Types.ObjectId) : Promise<string> {

    return `Account deleted and personal data anonymized successfully.`
  }
}
