/**
 * Breachmeter is served at ayank.org/breachmeter, so the whole app lives under this path.
 * next/link, router.push, next/image and metadata add it automatically.
 * Plain fetch(), <a href> and window.location do not, so they go through withBase().
 */
export const BASE_PATH = "/breachmeter";

export const withBase = (path: string) => `${BASE_PATH}${path}`;
