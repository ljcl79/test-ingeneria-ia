type DividerProps = {
  label?: string
  className?: string
}

export function Divider({ label, className = '' }: DividerProps) {
  if (!label) {
    return <hr className={`border-field-border ${className}`} />
  }

  return (
    <div role="separator" className={`flex items-center gap-4 ${className}`}>
      <span aria-hidden="true" className="h-px flex-1 bg-field-border" />
      <span className="text-caption text-muted">{label}</span>
      <span aria-hidden="true" className="h-px flex-1 bg-field-border" />
    </div>
  )
}
