import { z } from 'zod';

export const createTokenSchema = z
  .strictObject({
    email: z.email().toLowerCase().optional(),
    username: z.string().trim().min(1).max(100).toLowerCase().optional(),
    password: z.string().min(1).max(128),
  })
  .refine(({ email, username }) => !email !== !username, {
    message: 'Send either email or username',
  });

export type CreateTokenDto = z.infer<typeof createTokenSchema>;

export const tokenResponseSchema = z.object({
  accessToken: z.string(),
  tokenType: z.literal('Bearer'),
  expiresIn: z.number().int(),
  _links: z.object({ me: z.object({ href: z.string() }) }),
});

export type TokenResponse = z.infer<typeof tokenResponseSchema>;
