import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Input } from './Input'

describe('Input', () => {
  it('lets the user type', async () => {
    render(<Input aria-label="Correo" />)
    const input = screen.getByRole('textbox', { name: 'Correo' })

    await userEvent.type(input, 'usuario123')

    expect(input).toHaveValue('usuario123')
  })

  it('is reported as invalid when flagged', () => {
    render(<Input aria-label="Correo" invalid />)
    expect(screen.getByRole('textbox')).toBeInvalid()
  })
})
