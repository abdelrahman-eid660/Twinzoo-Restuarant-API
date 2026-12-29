import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { userModel } from "src/DB/models";
import { MailService, OTPService, SecurityModule } from "src/common/service";
import { MailListener } from "src/common/listener/mail.listener";
import { VerifyOTPTemplate } from "src/common/templates";
import { SharedAuthenticationModule } from "src/common/modules";

@Module({
    imports : [userModel , SecurityModule , SharedAuthenticationModule],
    controllers : [AuthController],
    providers : [AuthService , MailListener, VerifyOTPTemplate, MailService , OTPService]
})
export class AuthModule {}