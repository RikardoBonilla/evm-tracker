import { NestFactory } from '@nestjs/core';
import { DEFAULT_PORT } from './app.constants';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT ?? DEFAULT_PORT);
}

void bootstrap();
