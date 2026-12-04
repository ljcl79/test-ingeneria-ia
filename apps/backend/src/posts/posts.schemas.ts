import { z } from 'zod';

const page = z.coerce.number().int().min(1).default(1);
const limit = z.coerce.number().int().min(1).max(50).default(6);

export const pageQuerySchema = z.object({ page, limit });

export type PageQuery = z.infer<typeof pageQuerySchema>;

export const listPostsSchema = z.object({
  q: z.string().trim().max(100).optional(),
  tag: z
    .union([z.string(), z.array(z.string())])
    .optional()
    .transform((tag) => [...new Set([tag ?? []].flat())]),
  sort: z.enum(['recent', 'popular']).default('recent'),
  page,
  limit,
});

export type ListPostsQuery = z.infer<typeof listPostsSchema>;

export interface Link {
  href: string;
  method?: string;
}

export interface Page<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  _links: { self: Link; next?: Link; prev?: Link };
}

export interface Author {
  username: string;
  name: string;
}

export interface PostResponse {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string | null;
  createdAt: string;
  author: Author;
  tags: string[];
  likeCount: number;
  commentCount: number;
  shareCount: number;
  likedByMe: boolean;
  _links: { likes: Link; comments: Link; shares: Link };
}

export const createCommentSchema = z.strictObject({
  body: z.string().trim().min(1).max(500),
});

export type CreateCommentDto = z.infer<typeof createCommentSchema>;

export interface CommentResponse {
  id: string;
  body: string;
  createdAt: string;
  author: Author;
  _links: { self: Link };
}
