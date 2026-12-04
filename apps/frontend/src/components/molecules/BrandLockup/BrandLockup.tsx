type BrandLockupProps = {
  className?: string
}

/** CodeConnect logo with its two-line wordmark, on a translucent dark plate. */
export function BrandLockup({ className = '' }: BrandLockupProps) {
  return (
    <div
      role="img"
      aria-label="CodeConnect"
      className={`inline-flex items-center gap-2 rounded-control border border-field-border/60 bg-night/70 px-4 py-1 text-ink md:py-2 ${className}`}
    >
      <img src="/logo.svg" alt="" width={32} height={32} className="size-6 md:size-8" />
      <span aria-hidden="true" className="flex flex-col">
        <span className="font-mono text-xs font-medium tracking-tight md:text-label md:tracking-tight">
          code
        </span>
        <span className="font-display text-sm leading-4.5 font-semibold tracking-tight md:text-action">
          connect
        </span>
      </span>
    </div>
  )
}
