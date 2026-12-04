import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { aPost } from '../../../test/posts'
import { PostCard } from './PostCard'

describe('PostCard', () => {
  it('shows the post and reports its actions', async () => {
    const handlers = { onLike: vi.fn(), onShare: vi.fn(), onComment: vi.fn() }
    render(<PostCard post={aPost()} {...handlers} notice="Enlace copiado" />)

    expect(screen.getByRole('article', { name: 'Botones táctiles' })).toBeInTheDocument()
    expect(screen.getByText('Controles con foco visible.')).toBeInTheDocument()
    expect(screen.getByText('@julio')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Enlace copiado')
    await userEvent.click(screen.getByRole('button', { name: 'Me gusta (4)' }))
    expect(handlers.onLike).toHaveBeenCalledOnce()
  })
})
