import { Icon, type IconName } from '../../atoms/Icon/Icon'

type PostActionsProps = {
  likeCount: number
  shareCount: number
  commentCount: number
  liked: boolean
  onLike: () => void
  onShare: () => void
  onComment: () => void
}

type ActionProps = {
  icon: IconName
  label: string
  count: number
  pressed?: boolean
  onClick: () => void
}

function Action({ icon, label, count, pressed, onClick }: ActionProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`flex min-w-6 flex-col items-center gap-1 rounded px-1 text-caption transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${pressed ? 'bg-field-border font-bold text-accent' : 'text-muted hover:text-ink'}`}
    >
      <Icon name={icon} size={16} />
      <span className="sr-only">{label}</span>{' '}
      {count}
    </button>
  )
}

export function PostActions(props: PostActionsProps) {
  return (
    <div className="flex gap-3">
      <Action icon="code" label="Me gusta" count={props.likeCount} pressed={props.liked} onClick={props.onLike} />
      <Action icon="share" label="Compartir" count={props.shareCount} onClick={props.onShare} />
      <Action icon="comment" label="Comentar" count={props.commentCount} onClick={props.onComment} />
    </div>
  )
}
