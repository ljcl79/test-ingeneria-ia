import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AuthorBadge } from './AuthorBadge'

describe('AuthorBadge', () => {
  it('names the author', () => {
    render(<AuthorBadge username="sofia" />)
    expect(screen.getByText('@sofia')).toBeInTheDocument()
  })
})
