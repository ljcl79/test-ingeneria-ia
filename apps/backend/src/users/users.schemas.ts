import { z } from 'zod';

export const createUserSchema = z.strictObject({
  name: z.string().trim().min(1).max(100),
  email: z.email().toLowerCase(),
  password: z.string().min(8).max(128),
});

export type CreateUserDto = z.infer<typeof createUserSchema>;

const linkSchema = z.object({
  href: z.string(),
  method: z.string().optional(),
});

export const userResponseSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  username: z.string(),
  email: z.email(),
  createdAt: z.iso.datetime(),
  _links: z.object({ self: linkSchema, tokens: linkSchema }),
});

export type UserResponse = z.infer<typeof userResponseSchema>;
