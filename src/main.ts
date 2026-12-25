import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks(); // 서버를 끌 때 DB 연결 정리
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
