import { cva } from 'class-variance-authority'
import type { InputHTMLAttributes } from 'react'

const input = cva(
  'w-full rounded-field border bg-field px-4 py-2 text-body-sm text-ink placeholder:text-placeholder transition-colors focus:outline-none focus-visible:border-accent focus-visible:ring-1 focus-visible:ring-accent',
  {
    variants: {
      invalid: { true: 'border-danger', false: 'border-control-border' },
    },
  },
)

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean
}

export function Input({ invalid = false, className, ...props }: InputProps) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={input({ invalid, className })}
      {...props}
    />
  )
}
