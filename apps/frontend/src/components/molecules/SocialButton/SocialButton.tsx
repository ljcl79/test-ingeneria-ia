type SocialButtonProps = {
  name: string
  iconSrc: string
  onClick?: () => void
}

export function SocialButton({ name, iconSrc, onClick }: SocialButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex flex-col items-center gap-1 rounded-control p-1 text-caption text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
    >
      <span className="flex size-11 items-center justify-center rounded-full border border-field-border bg-field transition-colors group-hover:border-muted">
        <img src={iconSrc} alt="" width={20} height={20} className="size-5" />
      </span>
      {name}
    </button>
  )
}
