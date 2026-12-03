import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Heading } from './Heading'

describe('Heading', () => {
  it('renders a level 1 heading by default', () => {
    render(<Heading>Iniciar sesión</Heading>)
    expect(
      screen.getByRole('heading', { level: 1, name: 'Iniciar sesión' }),
    ).toBeInTheDocument()
  })

  it('renders the requested level', () => {
    render(<Heading level={2}>Sección</Heading>)
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument()
  })
})
