import { NestFactory } from '@nestjs/core';
import { DEFAULT_PORT } from './app.constants';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  configureApp(app);
  await app.listen(process.env.PORT ?? DEFAULT_PORT);
}

void bootstrap();
