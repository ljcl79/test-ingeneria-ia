import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { aPost } from '../../../test/posts'
import { PostList } from './PostList'

describe('PostList', () => {
  it('lists the posts and says which one was acted on', async () => {
    const onComment = vi.fn()
    const second = aPost({ id: 'p2', title: 'Panel' })
    render(
      <PostList
        posts={[aPost(), second]}
        notice={{ postId: 'p2', content: 'Enlace copiado' }}
        onLike={() => {}}
        onShare={() => {}}
        onComment={onComment}
      />,
    )

    expect(screen.getAllByRole('article')).toHaveLength(2)
    const card = screen.getByRole('article', { name: 'Panel' })
    expect(within(card).getByRole('status')).toHaveTextContent('Enlace copiado')
    await userEvent.click(within(card).getByRole('button', { name: 'Comentar (1)' }))
    expect(onComment).toHaveBeenCalledWith(second)
  })
})
