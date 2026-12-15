import { INestApplication } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Connection, Types } from 'mongoose';
import { ACTIVITIES_COLLECTION } from '../../src/activities/activities.constants';
import { MONGODB_URI_ENV } from '../../src/app.constants';
import { AppModule } from '../../src/app.module';
import { configureApp } from '../../src/app.setup';

export interface TestApp {
  app: INestApplication;
  clearDatabase: () => Promise<void>;
  /** Reads the database directly, to check data the API no longer exposes (after a cascade). */
  countActivitiesOfProject: (projectId: string) => Promise<number>;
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
    countActivitiesOfProject: (projectId: string) =>
      connection
        .collection(ACTIVITIES_COLLECTION)
        .countDocuments({ projectId: new Types.ObjectId(projectId) }),
    close: async () => {
      await app.close();
      await mongo.stop();
    },
  };
}
