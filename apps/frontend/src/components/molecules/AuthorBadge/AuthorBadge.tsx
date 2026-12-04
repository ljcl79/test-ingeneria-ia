import { Avatar } from '../../atoms/Avatar/Avatar'

type AuthorBadgeProps = {
  username: string
}

export function AuthorBadge({ username }: AuthorBadgeProps) {
  return (
    <p className="flex min-w-0 items-center gap-2 text-label text-muted">
      <Avatar name={username} />
      <span className="truncate">@{username}</span>
    </p>
  )
}
