import { request } from './http'
import * as session from './session'

// Shapes of the backend's post representations.

type Author = { username: string; name: string }

export type Post = {
  id: string
  title: string
  description: string
  thumbnailUrl: string | null
  createdAt: string
  author: Author
  tags: string[]
  likeCount: number
  commentCount: number
  shareCount: number
  likedByMe: boolean
}

export type Comment = {
  id: string
  body: string
  createdAt: string
  author: Author
}

export type Page<T> = { items: T[]; page: number; limit: number; total: number }

export type ListParams = {
  q: string
  tags: string[]
  sort: 'recent' | 'popular'
  page: number
}

const post = (id: string) => `/posts/${encodeURIComponent(id)}`
const token = () => session.getToken()

export function listPosts({ q, tags, sort, page }: ListParams, signal?: AbortSignal) {
  const query = new URLSearchParams([
    ...(q ? [['q', q]] : []),
    ...tags.map((tag) => ['tag', tag]),
    ['sort', sort],
    ['page', String(page)],
  ])
  return request<Page<Post>>(`/posts?${query}`, { token: token(), signal })
}

export const listTags = () => request<{ items: string[] }>('/tags')

export const like = (id: string) =>
  request(`${post(id)}/likes/me`, { method: 'PUT', token: token() })

export const unlike = (id: string) =>
  request(`${post(id)}/likes/me`, { method: 'DELETE', token: token() })

export const share = (id: string) =>
  request<{ shareCount: number }>(`${post(id)}/shares`, { method: 'POST' })

export const listComments = (id: string, page: number) =>
  request<Page<Comment>>(`${post(id)}/comments?limit=50&page=${page}`)

export const addComment = (id: string, body: string) =>
  request<Comment>(`${post(id)}/comments`, { method: 'POST', body: { body }, token: token() })
