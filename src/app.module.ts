import { Module, Request, Response } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { SharedAuthenticationModule } from './common/modules';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'node:path';
import { CacheModule } from '@nestjs/cache-manager';
import { S3Service } from './common/service';
import { AuthenticationGuard, AuthorizationGuard } from './common/guard';
import { ResponseInterceptor } from './common/interceptor';

@Module({
  imports: [
    SharedAuthenticationModule , EventEmitterModule.forRoot(),
    ConfigModule.forRoot({envFilePath: ['.env.development' , '.env.production'], isGlobal : true}),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async(configService : ConfigService)=> ({
        uri : configService.get<string>('DB_URI'),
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
    CacheModule.register({isGlobal : true , ttl : 10000}),
    ],
  controllers: [AppController],
  providers: [AppService , S3Service , AuthorizationGuard , AuthenticationGuard , ResponseInterceptor],
})
export class AppModule {}
