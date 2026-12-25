import { emailMaxLength, passwordMaxLength, passwordMinLength } from '@repo/shared';
import { z } from 'zod/mini';

export const credentialsSchema = z.object({
  email: z
    .email('Enter an email address, like name@example.com.')
    .check(
      z.maxLength(emailMaxLength, `Use an email address of ${emailMaxLength} characters or fewer.`),
    ),
  password: z
    .string()
    .check(
      z.minLength(passwordMinLength, `Use at least ${passwordMinLength} characters.`),
      z.maxLength(passwordMaxLength, `Use ${passwordMaxLength} characters or fewer.`),
    ),
});

export const loginSchema = z.object({
  email: credentialsSchema.shape.email,
  password: z.string().check(z.minLength(1, 'Enter your password.')),
});

export const deleteAccountSchema = z.object({ password: loginSchema.shape.password });
