import { INestApplication } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Connection, Types } from 'mongoose';
import { ACTIVITIES_COLLECTION } from '../../src/activities/activities.constants';
import { MONGODB_URI_ENV } from '../../src/app.constants';
import { AppModule } from '../../src/app.module';
import { configureApp } from '../../src/app.setup';
import { PROJECTS_COLLECTION } from '../../src/projects/projects.constants';

export type RawDocument = Record<string, unknown>;

/**
 * Reads MongoDB directly, without Mongoose, so the soft delete filter does not apply:
 * tests use it to check documents the API hides.
 */
export interface RawDatabase {
  project: (id: string) => Promise<RawDocument | null>;
  activity: (id: string) => Promise<RawDocument | null>;
  activitiesOfProject: (projectId: string) => Promise<RawDocument[]>;
}

export interface TestApp {
  app: INestApplication;
  raw: RawDatabase;
  clearDatabase: () => Promise<void>;
  close: () => Promise<void>;
}

function rawDatabase(connection: Connection): RawDatabase {
  const byId = (collection: string, id: string) =>
    connection.collection(collection).findOne({ _id: new Types.ObjectId(id) });
  return {
    project: (id) => byId(PROJECTS_COLLECTION, id),
    activity: (id) => byId(ACTIVITIES_COLLECTION, id),
    activitiesOfProject: (projectId) =>
      connection
        .collection(ACTIVITIES_COLLECTION)
        .find({ projectId: new Types.ObjectId(projectId) })
        .toArray(),
  };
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
    raw: rawDatabase(connection),
    clearDatabase: async () => {
      await connection.dropDatabase();
    },
    close: async () => {
      await app.close();
      await mongo.stop();
    },
  };
}
