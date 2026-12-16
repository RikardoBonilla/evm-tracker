/**
 * How long the MongoDB ping may take. When the database has just gone down, the driver can wait
 * up to 30 s to notice; the health check answers 503 long before that.
 */
export const DATABASE_PING_TIMEOUT_MS = 2000;

export const DATABASE_UNAVAILABLE_MESSAGE = 'MongoDB is not available';
