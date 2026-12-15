// MongoDB runs this script once, the first time the container starts with an empty volume.
// It creates the application user, the collections, the indexes and a sample project.
// Documents are soft-deleted: deletedAt is null while a project or activity is active.

function readRequiredEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return value;
}

function createAppUser(appDatabase, databaseName) {
  const appUsername = readRequiredEnv('MONGO_APP_USERNAME');
  appDatabase.createUser({
    user: appUsername,
    pwd: readRequiredEnv('MONGO_APP_PASSWORD'),
    roles: [{ role: 'readWrite', db: databaseName }],
  });
  print(`Created user "${appUsername}" with readWrite access on "${databaseName}"`);
}

function createCollections(appDatabase) {
  appDatabase.createCollection('projects');
  appDatabase.createCollection('activities');
  appDatabase.activities.createIndex(
    { projectId: 1, deletedAt: 1 },
    { name: 'idx_activities_projectId_deletedAt' },
  );
  print('Created collections "projects" and "activities" with an index on projectId + deletedAt');
}

// Sample data: the worked example used to learn EVM.
// Expected project totals: BAC 40,000 · PV 22,000 · EV 21,000 · AC 21,500 · CPI 0.98 · SPI 0.95
function insertSampleProject(appDatabase) {
  const now = new Date();
  const { insertedId: projectId } = appDatabase.projects.insertOne({
    name: 'Sample project',
    description: 'Worked EVM example with 3 activities',
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  });

  appDatabase.activities.insertMany([
    {
      projectId,
      name: 'Design',
      budgetAtCompletion: 10000,
      plannedProgressPercent: 100,
      actualProgressPercent: 100,
      actualCost: 9000,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    },
    {
      projectId,
      name: 'Development',
      budgetAtCompletion: 20000,
      plannedProgressPercent: 50,
      actualProgressPercent: 40,
      actualCost: 10000,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    },
    {
      projectId,
      name: 'Testing',
      budgetAtCompletion: 10000,
      plannedProgressPercent: 20,
      actualProgressPercent: 30,
      actualCost: 2500,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    },
  ]);
  print(`Inserted sample project ${projectId} with 3 activities`);
}

const databaseName = readRequiredEnv('MONGO_INITDB_DATABASE');
const appDatabase = db.getSiblingDB(databaseName);

createAppUser(appDatabase, databaseName);
createCollections(appDatabase);
insertSampleProject(appDatabase);
