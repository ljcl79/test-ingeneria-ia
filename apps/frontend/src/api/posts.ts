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
