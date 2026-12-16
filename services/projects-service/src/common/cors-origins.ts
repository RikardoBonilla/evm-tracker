export const CORS_ORIGINS_ENV = 'CORS_ORIGINS';
const ORIGIN_SEPARATOR = ',';

/**
 * Reads the allowed browser origins from a comma-separated list, e.g.
 * "http://localhost:8081,http://192.168.1.20:8081". Empty or missing means no origin is allowed,
 * so CORS stays closed unless it is configured. Native apps (Expo Go) do not need CORS.
 */
export function parseCorsOrigins(value: string | undefined): string[] {
  return (value ?? '')
    .split(ORIGIN_SEPARATOR)
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);
}
