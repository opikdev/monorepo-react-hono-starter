import type { ClientResponse } from 'hono/client';
import type { SuccessStatusCode } from 'hono/utils/http-status';
import { ApiError } from './problem';

type AnyResponse = ClientResponse<unknown, number, string>;

type SuccessData<R> =
  R extends ClientResponse<infer T, infer Status, string>
    ? Status extends SuccessStatusCode
      ? T
      : never
    : never;

export async function request<R extends AnyResponse>(
  call: Promise<R>,
): Promise<{ data: SuccessData<R>; headers: Headers }> {
  const response = await call;
  const text = await response.text();
  if (!response.ok) throw new ApiError(response, parseJson(text));
  return {
    data: (text ? JSON.parse(text) : undefined) as SuccessData<R>,
    headers: response.headers,
  };
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
