import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { SharedAuthenticationModule } from './common/modules';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { CacheModule } from '@nestjs/cache-manager';
import { S3Service } from './common/service';
import { AuthenticationGuard, AuthorizationGuard } from './common/guard';
import { validateEnv } from './config';
import { ValidationCheckController } from './dev/test';
import { AuthModule, UsersModule } from './modules';
import { ThrottlerModule } from '@nestjs/throttler';
import { TokenSourceMiddleware } from './dev/middle';

@Module({
  imports: [
    SharedAuthenticationModule , EventEmitterModule.forRoot(),
    ConfigModule.forRoot({envFilePath: `.env.${process.env.NODE_ENV ?? 'development'}`, isGlobal : true , validate : validateEnv}),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async(configService : ConfigService)=> ({
        uri : configService.get<string>('DB_URI' , {infer : true}),
        onConnectionCreate: (connection: Connection)=>{
          connection.on('connected' , ()=>console.log(`DB Connected successfuly✅ ✅`));
          connection.on('open', ()=> console.log('DB Connection have opened already❤️'))
          connection.on('disconnected', () => console.log('disconnected ❌🤒'));
          connection.on('reconnected', () => console.log('reconnected ⏳'));
          connection.on('disconnecting', () =>console.log('disconnecting 🙆‍♂️😨'));
        },
      }),
      inject: [ConfigService]
    }),
    // GraphQLModule.forRoot<ApolloDriverConfig>({
    //   driver : ApolloDriver,
    //   autoSchemaFile : join(process.cwd() , 'src/schema.gql'),
    //   context: ({req , res} : {req : Request , res : Response})=> ({req , res})
    // }),
    CacheModule.register({isGlobal : true , ttl : 10000}), ThrottlerModule,
    AuthModule , UsersModule
    ],
  controllers: [AppController , ValidationCheckController],
  providers: [AppService , S3Service , AuthorizationGuard , AuthenticationGuard],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TokenSourceMiddleware).forRoutes('*');
  }
}
