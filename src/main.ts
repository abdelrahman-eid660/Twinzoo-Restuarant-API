import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';
import { ResponseInterceptor } from './common/interceptor';
import { ValidationPipe } from '@nestjs/common';
import { port } from './config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(cookieParser)
  app.useGlobalInterceptors(new ResponseInterceptor())
  app.useGlobalPipes(new ValidationPipe({transform : true,stopAtFirstError: true,whitelist: true,forbidNonWhitelisted: false}));
  await app.listen(port, () => {console.log(`Server is running on port ${port}`)});
}
void bootstrap();
