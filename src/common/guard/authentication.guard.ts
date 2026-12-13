/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
/* eslint-disable no-case-declarations */
/* eslint-disable @typescript-eslint/unbound-method */
import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Observable } from "rxjs";
import { IS_PUBLIC_KEY, tokenTypeName } from "../decorator";
import { TokenTypeEnum } from "../enum";
import { IAuthReq, IAuthSocket } from "../interface";
import { parseCookie } from 'cookie';
import { GqlExecutionContext } from '@nestjs/graphql';
import { TokenService } from "../service";


@Injectable()
export class AuthenticationGuard implements CanActivate {
    constructor(private readonly reflector : Reflector , private readonly tokenService : TokenService){}
    async canActivate(context: ExecutionContext):Promise<boolean> {
        try {
            const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY , [context.getHandler() , context.getClass()])
            if (isPublic) {
                return true
            }
            const tokenType = this.reflector.getAllAndOverride<TokenTypeEnum>(tokenTypeName,[context.getHandler() , context.getClass()]) ?? TokenTypeEnum.ACCESS
            let authorization!: string
            let req! : IAuthReq | IAuthSocket
            const type = context.getType<'http' | 'ws' | 'graphql'>()
            switch (type) {
                case 'ws':
                    req = context.switchToWs().getClient as unknown as IAuthSocket
                    const cookies = parseCookie(req.handshake.headers.cookie ?? '')
                    if (tokenType === TokenTypeEnum.REFREASH) {
                        authorization = cookies.refreshToken ?? req.handshake.auth.authorization ?? req.handshake.headers.authorization
                    }else{
                        authorization = cookies.accessToken ?? req.handshake.auth.authorization ?? req.handshake.headers.authorization
                    }
                    break;
                case 'graphql':
                    const gqlContext = GqlExecutionContext.create(context)
                    req = gqlContext.getContext().req as IAuthReq
                    if (tokenType === TokenTypeEnum.REFREASH) {
                        authorization = req.cookies?.refreshToken ?? req.headers.authorization as string;
                    }else{
                        authorization = req.cookies?.refreshToken ?? req.headers.authorization as string;
                    }
                    break
                default:
                case 'http':
                    req = context.switchToHttp().getRequest() as IAuthReq
                    if (tokenType === TokenTypeEnum.REFREASH) {
                      authorization = req.cookies?.refreshToken ?? req.headers.authorization as string;
                    }else{
                        authorization = req.cookies?.refreshToken ?? req.headers.authorization as string;                    }
                    break;
            }     
            if (!authorization) {
                if (isPublic) {
                    req.user = null as any
                    return true
                }
                throw new UnauthorizedException('Missing Authorization')
            }
            let credential = authorization
            if (authorization.startsWith('Bearer ')) {
                credential = authorization.slice(7)
            }
            const {user , decode} = await this.tokenService.decodedToken({token : credential , tokenType})
            req.user = user
            req.decode = decode
            return true
            } catch (error : any) {
                throw new UnauthorizedException(error.message);
            }
        }
}