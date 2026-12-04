type AvatarProps = {
  name: string
}

/** Decorative initial: the name is always written next to it. */
export function Avatar({ name }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-field-border text-caption text-accent"
    >
      {name.charAt(0).toUpperCase()}
    </span>
  )
}
