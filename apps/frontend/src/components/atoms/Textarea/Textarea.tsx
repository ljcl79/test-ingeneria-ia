import { cva } from 'class-variance-authority'
import type { TextareaHTMLAttributes, Ref } from 'react'

const textarea = cva(
  'w-full rounded-field border bg-field px-4 py-2 text-body-sm text-ink placeholder:text-placeholder focus:outline-none focus-visible:border-accent focus-visible:ring-1 focus-visible:ring-accent',
  {
    variants: {
      invalid: { true: 'border-danger', false: 'border-control-border' },
    },
  },
)

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  invalid?: boolean
  ref?: Ref<HTMLTextAreaElement>
}

export function Textarea({ invalid = false, className, ...props }: TextareaProps) {
  return (
    <textarea
      aria-invalid={invalid || undefined}
      className={textarea({ invalid, className })}
      {...props}
    />
  )
}
