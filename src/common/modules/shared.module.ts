import { Module } from "@nestjs/common";
import { userModel } from "src/DB/models";
import { TokenService } from "../service";
import { JwtService } from "@nestjs/jwt";
import { CacheService, FCMRedisService } from "../service/cache";
import { UserRepository } from "src/DB/Repository";
import { FCMService } from "../service/notification";
import { createClient } from "redis";
import { ConfigService } from "@nestjs/config";
import { SecurityModule } from "../service/security/security.module";

@Module({
    imports : [userModel , SecurityModule],
    exports : ['REDIS_CLIENT' , TokenService , JwtService , CacheService , UserRepository , FCMRedisService , FCMService],
    providers:[
        {
            provide: 'REDIS_CLIENT',
            useFactory: async (configService: ConfigService) => {
              const client = createClient({
                url: configService.get<string>('REDIS_URI'),
              });
              client.on('error', (err) => console.error(`Redis Client Error`, err));
              await client.connect();
              console.log(`Redis connected Successfuly ✅`);
              return client;
            },
            inject: [ConfigService],
        },
        UserRepository,
        CacheService,
        TokenService,
        JwtService,
        FCMService,
        FCMRedisService,
    ]
})
export class SharedAuthenticationModule {}