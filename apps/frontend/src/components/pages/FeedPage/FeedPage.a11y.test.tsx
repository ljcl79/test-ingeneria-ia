import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { stubApi } from '../../../test/api'
import { findViolations } from '../../../test/axe'
import { aPost } from '../../../test/posts'
import { FeedPage } from './FeedPage'

describe('FeedPage accessibility', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('has no automatically detectable violations, feed and dialog', async () => {
    stubApi({
      'GET /posts': () => [200, { items: [aPost()], page: 1, limit: 6, total: 1 }],
      'GET /tags': () => [200, { items: ['CSS'] }],
      'GET /posts/p1/comments': () => [200, { items: [], page: 1, limit: 50, total: 0 }],
    })
    const { container } = render(<FeedPage />)
    const article = await screen.findByRole('article')
    expect(await findViolations(container)).toEqual([])

    await userEvent.click(within(article).getByRole('button', { name: 'Comentar 1' }))
    expect(await findViolations(container)).toEqual([])
  })
})
