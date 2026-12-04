import { cva, type VariantProps } from 'class-variance-authority'
import type { AnchorHTMLAttributes } from 'react'

const textLink = cva(
  'inline-flex items-center gap-1 rounded transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
  {
    variants: {
      variant: {
        subtle: 'text-label text-muted underline underline-offset-2 hover:text-ink',
        accent: 'text-action text-accent hover:underline',
      },
    },
    defaultVariants: { variant: 'subtle' },
  },
)

type TextLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & VariantProps<typeof textLink>

export function TextLink({ variant, className, ...props }: TextLinkProps) {
  return (
    <a
      className={textLink({ variant, className })}
      {...props}
    />
  )
}
