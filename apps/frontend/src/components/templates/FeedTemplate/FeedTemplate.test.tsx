import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FeedTemplate } from './FeedTemplate'

describe('FeedTemplate', () => {
  it('lays out navigation and content under a titled page', () => {
    render(
      <FeedTemplate nav={<nav aria-label="Principal">menu</nav>}>
        <p>contenido</p>
      </FeedTemplate>,
    )

    expect(screen.getByRole('navigation', { name: 'Principal' })).toBeInTheDocument()
    expect(screen.getByRole('main')).toHaveTextContent('contenido')
    expect(screen.getByRole('heading', { level: 1, name: 'Feed' })).toBeInTheDocument()
    expect(document.title).toBe('Feed | Code Connect')
  })
})
