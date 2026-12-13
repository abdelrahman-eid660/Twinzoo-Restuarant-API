import { applyDecorators, UseGuards } from "@nestjs/common";
import { RoleEnum, TokenTypeEnum } from "../enum";
import { RolesDecorator } from "./roles.decorator";
import { TokenTypeDecorator } from "./tokenType.decorator";
import { AuthenticationGuard, AuthorizationGuard } from "../guard";
import { Public } from "./IsPublic.decorator";

export const Auth = ({  tokenType = TokenTypeEnum.ACCESS,roles = Object.values(RoleEnum),isPublic = false} : {  tokenType?: TokenTypeEnum;roles?: RoleEnum[], isPublic? : boolean})=>{
    const decorators = [TokenTypeDecorator(tokenType),RolesDecorator(...roles),UseGuards(AuthenticationGuard , AuthorizationGuard)]
    if (isPublic) {
        decorators.push(Public())
    }
    return applyDecorators(...decorators)
}