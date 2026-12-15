import { readApiUrl } from './read-api-url';

/** Expo inlines EXPO_PUBLIC_ variables at build time; it must be read exactly like this. */
export const API_URL = readApiUrl(process.env.EXPO_PUBLIC_API_URL);
