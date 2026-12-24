import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import type { InferResponseType } from 'hono/client';
import { api } from '@/lib/api/client';
import { request } from '@/lib/api/request';

export type Note = InferResponseType<(typeof api.notes)[':id']['$get'], 200>;
export type NoteInput = { title: string; body: string };
export type VersionedNote = { note: Note; etag: string };

export const pageSize = 20;

export const notesQueryKey = ['notes'] as const;

export const notesQueryOptions = infiniteQueryOptions({
  queryKey: [...notesQueryKey, 'list'],
  queryFn: async ({ pageParam }) => {
    const query = { limit: String(pageSize), ...(pageParam && { cursor: pageParam }) };
    return (await request(api.notes.$get({ query }))).data;
  },
  initialPageParam: '',
  getNextPageParam: (page) => page.meta.nextCursor ?? undefined,
});

export function noteQueryOptions(id: string) {
  return queryOptions({
    queryKey: [...notesQueryKey, 'detail', id],
    queryFn: async () => versioned(await request(api.notes[':id'].$get({ param: { id } }))),
  });
}

function versioned({ data, headers }: { data: Note; headers: Headers }): VersionedNote {
  const etag = headers.get('ETag');
  if (!etag) throw new Error(`The API sent note ${data.id} without an ETag`);
  return { note: data, etag };
}

export async function createNote(input: NoteInput, idempotencyKey: string): Promise<Note> {
  const { data } = await request(
    api.notes.$post({ json: input, header: { 'idempotency-key': idempotencyKey } }),
  );
  return data;
}

export async function updateNote(
  id: string,
  input: NoteInput,
  etag: string,
): Promise<VersionedNote> {
  return versioned(
    await request(
      api.notes[':id'].$patch({ param: { id }, json: input, header: { 'if-match': etag } }),
    ),
  );
}

export async function deleteNote(id: string): Promise<void> {
  await request(api.notes[':id'].$delete({ param: { id } }));
}
