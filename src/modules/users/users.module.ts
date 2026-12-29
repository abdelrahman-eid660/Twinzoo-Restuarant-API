import { Module } from "@nestjs/common";
import { UsersController } from "./user.controller";
import { UsersService } from "./users.service";
import { userModel } from "src/DB/models";
import { UserRepository } from "src/DB/Repository";
import { CloudinaryService, SecurityService } from "src/common/service";
import { SharedAuthenticationModule } from "src/common/modules";

@Module({
    imports : [SharedAuthenticationModule , userModel],
    controllers : [UsersController],
    providers : [UsersService , SecurityService , UserRepository , CloudinaryService]
})
export class UsersModule {}