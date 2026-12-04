import type { LabelHTMLAttributes } from 'react'

export function Label({
  className = '',
  ...props
}: LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label className={`text-label text-ink ${className}`} {...props} />
  )
}
