import { Module } from "@nestjs/common";
import { UsersController } from "./user.controller";
import { UsersService } from "./users.service";
import { userModel } from "src/DB/models";
import { UserRepository } from "src/DB/Repository";

@Module({
    imports : [userModel],
    controllers : [UsersController],
    providers : [UsersService , UserRepository]
})
export class UsersModule {}