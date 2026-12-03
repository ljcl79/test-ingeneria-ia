import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TextLink } from './TextLink'

describe('TextLink', () => {
  it('links to its destination', () => {
    render(<TextLink href="/registro">¡Crea tu cuenta!</TextLink>)
    expect(screen.getByRole('link', { name: '¡Crea tu cuenta!' })).toHaveAttribute(
      'href',
      '/registro',
    )
  })
})
