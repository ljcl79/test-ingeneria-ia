type BrandLockupProps = {
  className?: string
  /** Without the translucent plate, for solid backgrounds. */
  plain?: boolean
}

/** CodeConnect logo with its two-line wordmark, on a translucent dark plate. */
export function BrandLockup({ className = '', plain = false }: BrandLockupProps) {
  return (
    <div
      role="img"
      aria-label="CodeConnect"
      className={`inline-flex items-center gap-2 text-ink ${plain ? '' : 'rounded-control border border-field-border/60 bg-night/70 px-4 py-1 md:py-2'} ${className}`}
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
