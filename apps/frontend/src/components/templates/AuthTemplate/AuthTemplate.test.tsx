import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AuthTemplate } from './AuthTemplate'

describe('AuthTemplate', () => {
  it('shows the banner, the heading and the page content', () => {
    render(
      <AuthTemplate
        banner={{ src: '/banner.png', alt: 'Persona programando', width: 463, height: 636 }}
        title="Título"
        subtitle="Subtítulo"
      >
        <p>Contenido</p>
      </AuthTemplate>,
    )

    expect(screen.getByRole('img', { name: 'Persona programando' })).toHaveAttribute(
      'src',
      '/banner.png',
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Título' })).toBeInTheDocument()
    expect(screen.getByText('Subtítulo')).toBeInTheDocument()
    expect(document.title).toBe('Título | Code Connect')
    expect(screen.getByText('Contenido')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'CodeConnect' })).toBeInTheDocument()
  })
})
