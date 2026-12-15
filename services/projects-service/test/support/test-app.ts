import { INestApplication } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Connection } from 'mongoose';
import { MONGODB_URI_ENV } from '../../src/app.constants';
import { AppModule } from '../../src/app.module';
import { configureApp } from '../../src/app.setup';

export interface TestApp {
  app: INestApplication;
  clearDatabase: () => Promise<void>;
  close: () => Promise<void>;
}

/** Starts the real application against a temporary in-memory MongoDB. */
export async function createTestApp(): Promise<TestApp> {
  const mongo = await MongoMemoryServer.create();
  process.env[MONGODB_URI_ENV] = mongo.getUri();

  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = moduleRef.createNestApplication();
  configureApp(app);
  await app.init();

  const connection = app.get<Connection>(getConnectionToken());

  return {
    app,
    clearDatabase: async () => {
      await connection.dropDatabase();
    },
    close: async () => {
      await app.close();
      await mongo.stop();
    },
  };
}
