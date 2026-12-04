import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PostThumbnail } from './PostThumbnail'

describe('PostThumbnail', () => {
  it('shows the image', () => {
    render(<PostThumbnail src="/a.png" title="Botones" />)
    expect(screen.getByRole('img', { name: 'Vista previa de Botones' })).toHaveAttribute('src', '/a.png')
    expect(screen.queryByText('Sin vista previa')).not.toBeInTheDocument()
  })

  it('shows a placeholder without an image', () => {
    render(<PostThumbnail src={null} title="Botones" />)
    expect(screen.getByText('Sin vista previa')).toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('falls back when the image fails, and tries again with a new one', () => {
    const { rerender } = render(<PostThumbnail src="/roto.png" title="Botones" />)
    fireEvent.error(screen.getByRole('img'))
    expect(screen.getByText('Sin vista previa')).toBeInTheDocument()

    rerender(<PostThumbnail src="/otro.png" title="Botones" />)
    expect(screen.getByRole('img')).toHaveAttribute('src', '/otro.png')
  })
})
