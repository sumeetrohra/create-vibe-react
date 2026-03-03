import { env } from './env';

/**
 * Custom fetch instance used by Orval-generated hooks.
 * Centralizes base URL, headers, and error handling.
 */
export const customInstance = async <T>(
  url: string,
  options?: RequestInit,
): Promise<T> => {
  const response = await fetch(`${env.API_BASE_URL}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status.toString()}`);
  }

  return response.json() as Promise<T>;
};

export default customInstance;
