// MongoDB runs this script once, the first time the container starts with an empty volume.
// It creates the application user with access to the application database only,
// so the services never connect with the root account.

function readRequiredEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return value;
}

const databaseName = readRequiredEnv('MONGO_INITDB_DATABASE');
const appUsername = readRequiredEnv('MONGO_APP_USERNAME');
const appPassword = readRequiredEnv('MONGO_APP_PASSWORD');

const appDatabase = db.getSiblingDB(databaseName);

appDatabase.createUser({
  user: appUsername,
  pwd: appPassword,
  roles: [{ role: 'readWrite', db: databaseName }],
});

print(`Created user "${appUsername}" with readWrite access on "${databaseName}"`);
