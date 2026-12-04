import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { PostActions } from './PostActions'

describe('PostActions', () => {
  it('offers like, share and comment with their counts', async () => {
    const handlers = { onLike: vi.fn(), onShare: vi.fn(), onComment: vi.fn() }
    render(<PostActions likeCount={14} shareCount={8} commentCount={5} liked {...handlers} />)

    await userEvent.click(screen.getByRole('button', { name: 'Me gusta (14)', pressed: true }))
    await userEvent.click(screen.getByRole('button', { name: 'Compartir (8)' }))
    await userEvent.click(screen.getByRole('button', { name: 'Comentar (5)' }))

    for (const handler of Object.values(handlers)) expect(handler).toHaveBeenCalledOnce()
  })
})
