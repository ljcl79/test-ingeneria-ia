import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { aComment } from '../../../test/posts'
import { CommentsDialog } from './CommentsDialog'

function setup(over: Partial<Parameters<typeof CommentsDialog>[0]> = {}) {
  const onSubmit = vi.fn().mockResolvedValue(true)
  const onClose = vi.fn()
  render(
    <CommentsDialog
      title="Panel"
      comments={[aComment()]}
      loading={false}
      signedIn
      onSubmit={onSubmit}
      onClose={onClose}
      {...over}
    />,
  )
  return { onSubmit, onClose }
}

const field = () => screen.getByRole('textbox', { name: 'Tu comentario' })
const send = () => userEvent.click(screen.getByRole('button', { name: 'Comentar' }))

describe('CommentsDialog', () => {
  it('shows the comments in a dialog named after the post', () => {
    setup()
    expect(screen.getByRole('dialog', { name: 'Comentarios de Panel' })).toBeInTheDocument()
    expect(screen.getByText('¡Qué buen trabajo!')).toBeInTheDocument()
    expect(screen.getByText('@sofia')).toBeInTheDocument()
  })

  it('sends a comment and empties the field', async () => {
    const { onSubmit } = setup()
    await userEvent.type(field(), '  genial  ')
    await send()

    expect(onSubmit).toHaveBeenCalledWith('genial')
    expect(field()).toHaveValue('')
  })

  it('keeps the text when sending fails', async () => {
    setup({ onSubmit: vi.fn().mockResolvedValue(false) })
    await userEvent.type(field(), 'genial')
    await send()

    expect(field()).toHaveValue('genial')
  })

  it('does not send an empty comment', async () => {
    const { onSubmit } = setup()
    await send()

    expect(onSubmit).not.toHaveBeenCalled()
    expect(field()).toHaveFocus()
    expect(screen.getByRole('alert')).toHaveTextContent('Escribe un comentario.')
  })

  it('asks anonymous visitors to sign in instead of showing the field', () => {
    setup({ signedIn: false })
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Inicia sesión' })).toHaveAttribute('href', '/login')
  })

  it('closes from its button', async () => {
    const { onClose } = setup()
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('offers older pages and says when there is nothing yet', async () => {
    const onLoadMore = vi.fn()
    setup({ comments: [], onLoadMore })
    expect(screen.getByText('Todavía no hay comentarios.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Cargar más' }))
    expect(onLoadMore).toHaveBeenCalledOnce()
  })
})
