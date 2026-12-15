const TRAILING_SLASHES = /\/+$/;
const HTTP_URL = /^https?:\/\//;

/**
 * Validates the API base URL and removes trailing slashes, so paths can start with "/".
 * Fails loudly at startup: a missing URL would otherwise show up later as confusing network errors.
 */
export function readApiUrl(value: string | undefined): string {
  const url = (value ?? '').trim().replace(TRAILING_SLASHES, '');
  if (!HTTP_URL.test(url)) {
    throw new Error(
      'EXPO_PUBLIC_API_URL must be set to the projects-service URL, e.g. http://localhost:3000 ' +
        '(copy apps/mobile/.env.example to apps/mobile/.env).',
    );
  }
  return url;
}
