import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { userModel } from "src/DB/models";
import { UserRepository } from "src/DB/Repository";
import { MailService, OTPService, SecurityModule } from "src/common/service";
import { MailListener } from "src/common/listener/mail.listener";
import { VerifyOTPTemplate } from "src/common/templates";

@Module({
    imports : [userModel , SecurityModule],
    controllers : [AuthController],
    providers : [AuthService , UserRepository ,AuthService , MailListener, VerifyOTPTemplate, MailService , OTPService]
})
export class AuthModule {}