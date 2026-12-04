import type { ButtonHTMLAttributes } from 'react'

type ButtonVariant = 'primary' | 'ghost' | 'outline'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  fullWidth?: boolean
  size?: 'md' | 'sm'
}

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-on-accent hover:bg-accent-strong focus-visible:outline-accent',
  ghost: 'text-ink hover:text-accent focus-visible:outline-accent',
  outline: 'border border-accent text-accent hover:bg-field focus-visible:outline-accent',
}

export function Button({
  variant = 'primary',
  fullWidth = false,
  size = 'md',
  type = 'button',
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-field ${size === 'sm' ? 'px-4 py-2' : 'px-6 py-4'} text-action transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    />
  )
}
