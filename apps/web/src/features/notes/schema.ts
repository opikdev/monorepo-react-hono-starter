import { noteBodyMaxLength, noteTitleMaxLength } from '@repo/shared';
import { z } from 'zod/mini';

export const noteSchema = z.object({
  title: z
    .string()
    .check(
      z.trim(),
      z.minLength(1, 'Give the note a title.'),
      z.maxLength(noteTitleMaxLength, `Use ${noteTitleMaxLength} characters or fewer.`),
    ),
  body: z
    .string()
    .check(
      z.maxLength(
        noteBodyMaxLength,
        `Use ${noteBodyMaxLength.toLocaleString('en')} characters or fewer.`,
      ),
    ),
});
