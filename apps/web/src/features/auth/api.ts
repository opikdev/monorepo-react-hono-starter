import { queryOptions } from '@tanstack/react-query';
import type { InferResponseType } from 'hono/client';
import { api } from '@/lib/api/client';
import { ApiError } from '@/lib/api/problem';
import { request } from '@/lib/api/request';

export type User = InferResponseType<typeof api.users.me.$get, 200>;
export type Credentials = { email: string; password: string };

export const sessionQueryOptions = queryOptions({
  queryKey: ['session'],
  queryFn: async (): Promise<User | null> => {
    try {
      return (await request(api.users.me.$get())).data;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null;
      throw error;
    }
  },
  staleTime: 5 * 60_000,
});

export async function logIn(credentials: Credentials): Promise<void> {
  await request(api.sessions.$post({ json: { ...credentials, delivery: 'cookie' } }));
}

export async function logOut(): Promise<void> {
  try {
    await request(api.sessions.current.$delete());
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 401)) throw error;
  }
}

export async function register(credentials: Credentials): Promise<void> {
  await request(api.users.$post({ json: credentials }));
}

export async function deleteAccount(password: string): Promise<void> {
  await request(api.users.me.$delete({ json: { password } }));
}
