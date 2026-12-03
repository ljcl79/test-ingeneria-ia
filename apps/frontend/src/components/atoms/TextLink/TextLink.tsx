import type { AnchorHTMLAttributes } from 'react'

type TextLinkVariant = 'subtle' | 'accent'

type TextLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: TextLinkVariant
}

const variants: Record<TextLinkVariant, string> = {
  subtle: 'text-sm text-muted underline underline-offset-2 hover:text-ink',
  accent: 'font-semibold text-accent hover:underline',
}

export function TextLink({
  variant = 'subtle',
  className = '',
  ...props
}: TextLinkProps) {
  return (
    <a
      className={`inline-flex items-center gap-1 rounded transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${variants[variant]} ${className}`}
      {...props}
    />
  )
}
