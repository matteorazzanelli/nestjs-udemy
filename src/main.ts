import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true, // transform input to dto class
      whitelist: true, // remove fields that are not in dto
      forbidNonWhitelisted: true, // throw error if field is not in dto
      disableErrorMessages: process.env.NODE_ENV === 'prod', // disable error messages
    })
  ); // register global pipes for validation
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
