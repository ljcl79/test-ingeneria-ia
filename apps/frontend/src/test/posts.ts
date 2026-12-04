import type { Comment, Post } from '../api/posts'

export function aPost(over: Partial<Post> = {}): Post {
  return {
    id: 'p1',
    title: 'Botones táctiles',
    description: 'Controles con foco visible.',
    thumbnailUrl: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    author: { username: 'julio', name: 'Julio' },
    tags: ['CSS'],
    likeCount: 4,
    commentCount: 1,
    shareCount: 2,
    likedByMe: false,
    ...over,
  }
}

export function aComment(over: Partial<Comment> = {}): Comment {
  return {
    id: 'c1',
    body: '¡Qué buen trabajo!',
    createdAt: '2026-01-02T00:00:00.000Z',
    author: { username: 'sofia', name: 'Sofía' },
    ...over,
  }
}
