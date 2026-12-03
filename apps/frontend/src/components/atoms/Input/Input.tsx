import type { InputHTMLAttributes } from 'react'

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean
}

export function Input({ invalid = false, className = '', ...props }: InputProps) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={`w-full rounded-lg border bg-field px-4 py-2.5 text-ink placeholder:text-muted/60 transition-colors focus:outline-none focus-visible:border-accent focus-visible:ring-1 focus-visible:ring-accent ${invalid ? 'border-danger' : 'border-field-border'} ${className}`}
      {...props}
    />
  )
}
