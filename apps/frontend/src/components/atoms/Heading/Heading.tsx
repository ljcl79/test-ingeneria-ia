import { cva } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'

const heading = cva('text-ink', {
  variants: {
    level: {
      1: 'font-display text-display-sm sm:text-display',
      2: 'text-2xl font-semibold',
      3: 'text-lg font-medium',
    },
  },
})

type HeadingProps = HTMLAttributes<HTMLHeadingElement> & {
  level?: 1 | 2 | 3
}

export function Heading({ level = 1, className, ...props }: HeadingProps) {
  const Tag = `h${level}` as const
  return <Tag className={heading({ level, className })} {...props} />
}
