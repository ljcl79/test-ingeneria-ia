import type { ReactNode } from 'react'
import type { Post } from '../../../api/posts'
import { PostCard } from '../PostCard/PostCard'

type PostListProps = {
  posts: Post[]
  notice?: { postId: string; content: ReactNode }
  onLike: (post: Post) => void
  onShare: (post: Post) => void
  onComment: (post: Post) => void
}

export function PostList({ posts, notice, onLike, onShare, onComment }: PostListProps) {
  return (
    <ul className="grid gap-6 md:grid-cols-2">
      {posts.map((post) => (
        <li key={post.id} className="min-w-0">
          <PostCard
            post={post}
            notice={notice?.postId === post.id ? notice.content : undefined}
            onLike={() => onLike(post)}
            onShare={() => onShare(post)}
            onComment={() => onComment(post)}
          />
        </li>
      ))}
    </ul>
  )
}
