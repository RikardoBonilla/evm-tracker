import { INestApplication } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Connection, Types } from 'mongoose';
import { ACTIVITIES_COLLECTION } from '../../src/activities/activities.constants';
import { MONGODB_URI_ENV } from '../../src/app.constants';
import { AppModule } from '../../src/app.module';
import { configureApp } from '../../src/app.setup';
import { CORS_ORIGINS_ENV } from '../../src/common/cors-origins';
import {
  EVM_SERVICE_TIMEOUT_MS_ENV,
  EVM_SERVICE_URL_ENV,
} from '../../src/evm-client/evm-client.constants';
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
  /** Stops MongoDB under the running app, to test how it behaves when the database is down. */
  stopDatabase: () => Promise<void>;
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

export interface TestAppOptions {
  /** Where evm-service is. Tests that never ask for indicators can leave it out. */
  evmServiceUrl?: string;
  evmServiceTimeoutMs?: number;
  /** Browser origins allowed by CORS, comma-separated. */
  corsOrigins?: string;
}

/** Nothing listens on port 9 (discard) here: any call to evm-service fails fast. */
const UNUSED_EVM_SERVICE_URL = 'http://127.0.0.1:9';
const DEFAULT_TEST_EVM_TIMEOUT_MS = 2000;

/** Starts the real application against a temporary in-memory MongoDB. */
export async function createTestApp(options: TestAppOptions = {}): Promise<TestApp> {
  const mongo = await MongoMemoryServer.create();
  process.env[MONGODB_URI_ENV] = mongo.getUri();
  process.env[EVM_SERVICE_URL_ENV] = options.evmServiceUrl ?? UNUSED_EVM_SERVICE_URL;
  process.env[EVM_SERVICE_TIMEOUT_MS_ENV] = String(
    options.evmServiceTimeoutMs ?? DEFAULT_TEST_EVM_TIMEOUT_MS,
  );
  process.env[CORS_ORIGINS_ENV] = options.corsOrigins ?? '';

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
    stopDatabase: async () => {
      await mongo.stop();
    },
    close: async () => {
      await app.close();
      await mongo.stop();
    },
  };
}
