import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Icon } from './Icon'

describe('Icon', () => {
  it('is hidden from assistive tech when it has no label', () => {
    render(<Icon name="eye" />)
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('is announced by its label when given one', () => {
    render(<Icon name="check" label="Completado" />)
    expect(screen.getByRole('img', { name: 'Completado' })).toBeInTheDocument()
  })
})
