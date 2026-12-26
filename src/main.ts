import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, stopAtFirstError: true }), // DTO 규칙으로 검사
  );
  app.enableShutdownHooks(); // 서버를 끌 때 DB 연결 정리
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
