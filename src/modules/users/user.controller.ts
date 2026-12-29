import { Controller, Get, Param, Patch, UploadedFile, ParseFilePipe, UseInterceptors, Body, Post, Req, Res, Delete } from '@nestjs/common';
import { Auth, PermissionsDecorator, Profile, TokenTypeDecorator, User } from 'src/common/decorator';
import { PermissionEnum, RoleEnum, StorageApproachEnum, TokenTypeEnum } from 'src/common/enum';
import type { HUserDocument } from 'src/DB/models';
import type { IUser } from 'src/common/interface';
import type { IFile } from 'src/common/utils';
import { FileInterceptor } from '@nestjs/platform-express';
import { CloudMulter, fieldValidation } from 'src/common/utils/multer';
import { ObjectIdPipe } from 'src/common/pipe';
import { Types } from 'mongoose';
import type{ Request, Response } from 'express';
import { LogoutDTO, updateProfileDTO, UsersAccessDTO } from './dto';
import { UsersService } from './users.service';
@Auth({})
@Controller('users')
export class UsersController{
  constructor(private readonly usersService: UsersService) {}
  @Profile(true)
  @Get('profile')
  profile(@User() user: HUserDocument) : HUserDocument  {
    return  user
  }

  @UseInterceptors(FileInterceptor("profile-image" , CloudMulter({validation : fieldValidation.image , storageAprroach : StorageApproachEnum.MEMORY , fileSize : 10})))
  @Patch("profile-image")
  async profileImage(@UploadedFile(new ParseFilePipe({fileIsRequired : true}))file  : IFile , @User() user : HUserDocument) : Promise<IUser>{
    return await this.usersService.profileImage(user , file)
  }

  @Patch(':userId/update')
  async updateUser(@Param('userId' , ObjectIdPipe) userId: Types.ObjectId , @Body() data : updateProfileDTO) {
    return await this.usersService.updateUser(userId , data );
  }

  @Get('rotate')
  @TokenTypeDecorator(TokenTypeEnum.REFREASH)
  async rotate(@User() user : HUserDocument , @Req() req : Request , @Res({passthrough : true}) res : Response) {
    console.log({req});
    
    const tokens = await this.usersService.rotateToken( user,`${req.protocol}://${req.get('host')}`,req.decode);
    res.cookie('accessToken', tokens.accessToken, {
      httpOnly: true, sameSite: 'lax', secure: true,maxAge: 1000 * 60 * 15,
    });

    res.cookie('refreshToken', tokens.refreshToken, {
        httpOnly: true, sameSite: 'lax',secure: true, maxAge: 1000 * 60 * 60 * 24 * 30 * 12,
    });
    return {
      message: 'Access token rotated successfully',
    };
  }

  @Post('logout')
  async logout(@User() user : HUserDocument, @Body() data : LogoutDTO , @Req() req : Request , @Res() res : Response) {
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
    return await this.usersService.logout(data , user , req.decode );
  }

  @Auth({roles : [RoleEnum.OWNER]})
  @Patch('/:userId/access')
  async usersAccess(@Param('userId') userId: Types.ObjectId, @Body() body: UsersAccessDTO , @User() user : HUserDocument) {
    return await this.usersService.usersAccess(userId, body , user);
  }

  @PermissionsDecorator(PermissionEnum.DELETE_ACCOUNT_BY_MYSALF)
  @Delete(':userId')
  async deleteAccount(@Param('userId' , ObjectIdPipe) userId: Types.ObjectId) {
    return await this.usersService.deleteAccount(userId);
  }
}