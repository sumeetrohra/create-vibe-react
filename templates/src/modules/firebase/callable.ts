import { httpsCallable } from 'firebase/functions';
import { functions } from './firebase.config';

export const callable =
  <TInput, TOutput>(name: string) =>
  async (input: TInput): Promise<TOutput> => {
    const fn = httpsCallable<TInput, TOutput>(functions, name);
    const result = await fn(input);
    return result.data;
  };
