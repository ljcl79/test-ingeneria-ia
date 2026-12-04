import { cva, type VariantProps } from 'class-variance-authority'
import type { ButtonHTMLAttributes } from 'react'

const button = cva(
  'inline-flex items-center justify-center gap-2 rounded-field text-action transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60',
  {
    variants: {
      variant: {
        primary:
          'bg-accent text-on-accent hover:bg-accent-strong focus-visible:outline-accent',
        ghost: 'text-ink hover:text-accent focus-visible:outline-accent',
        outline: 'border border-accent text-accent hover:bg-field focus-visible:outline-accent',
      },
      size: { md: 'px-6 py-4', sm: 'px-4 py-2' },
      fullWidth: { true: 'w-full' },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof button>

export function Button({
  variant,
  fullWidth,
  size,
  type = 'button',
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={button({ variant, size, fullWidth, className })}
      {...props}
    />
  )
}
