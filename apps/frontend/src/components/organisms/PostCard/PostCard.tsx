import { useId, type ReactNode } from 'react'
import type { Post } from '../../../api/posts'
import { AuthorBadge } from '../../molecules/AuthorBadge/AuthorBadge'
import { PostActions } from '../../molecules/PostActions/PostActions'
import { PostThumbnail } from '../../molecules/PostThumbnail/PostThumbnail'

type PostCardProps = {
  post: Post
  onLike: () => void
  onShare: () => void
  onComment: () => void
  /** Short message about the last action on this post. */
  notice?: ReactNode
}

export function PostCard({ post, onLike, onShare, onComment, notice }: PostCardProps) {
  const titleId = useId()

  return (
    <article
      aria-labelledby={titleId}
      className="flex h-full flex-col overflow-hidden rounded-panel border border-field-border bg-surface"
    >
      <PostThumbnail src={post.thumbnailUrl} title={post.title} />
      <div className="flex flex-1 flex-col justify-between gap-4 p-6">
        <div className="flex flex-col gap-2">
          <h2 id={titleId} className="text-lg leading-6.5 font-medium wrap-break-word text-ink">
            {post.title}
          </h2>
          <p className="text-body-sm wrap-break-word text-muted">{post.description}</p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <PostActions
            likeCount={post.likeCount}
            shareCount={post.shareCount}
            commentCount={post.commentCount}
            liked={post.likedByMe}
            onLike={onLike}
            onShare={onShare}
            onComment={onComment}
          />
          <AuthorBadge username={post.author.username} />
        </div>
        {/* Always mounted, so screen readers announce the text when it appears. */}
        <p role="status" className="text-label text-accent empty:sr-only">
          {notice}
        </p>
      </div>
    </article>
  )
}
