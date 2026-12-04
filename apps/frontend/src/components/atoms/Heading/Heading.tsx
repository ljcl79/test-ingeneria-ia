import type { HTMLAttributes } from 'react'

type HeadingProps = HTMLAttributes<HTMLHeadingElement> & {
  level?: 1 | 2 | 3
}

const sizes = {
  1: 'font-display text-display-sm sm:text-display',
  2: 'text-2xl font-semibold',
  3: 'text-lg font-medium',
} as const

export function Heading({ level = 1, className = '', ...props }: HeadingProps) {
  const Tag = `h${level}` as const
  return <Tag className={`text-ink ${sizes[level]} ${className}`} {...props} />
}
