import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Divider } from './Divider'

describe('Divider', () => {
  it('shows its label between the lines', () => {
    render(<Divider label="o continúa con otras cuentas" />)
    expect(screen.getByRole('separator')).toHaveTextContent(
      'o continúa con otras cuentas',
    )
  })

  it('renders a plain separator without a label', () => {
    render(<Divider />)
    expect(screen.getByRole('separator')).toBeInTheDocument()
  })
})
