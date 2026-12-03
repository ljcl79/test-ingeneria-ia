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
      className="group flex flex-col items-center gap-1 rounded-lg p-1 text-sm text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
    >
      <img
        src={iconSrc}
        alt=""
        width={46}
        height={46}
        className="size-11 rounded-full transition-transform group-hover:scale-105"
      />
      {name}
    </button>
  )
}
