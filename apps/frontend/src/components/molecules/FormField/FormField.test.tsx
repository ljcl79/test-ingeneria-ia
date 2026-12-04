import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { FormField } from './FormField'

describe('FormField', () => {
  it('lets the user type into the labelled input', async () => {
    render(<FormField id="email" label="Correo o usuario" />)
    const input = screen.getByLabelText('Correo o usuario')

    await userEvent.type(input, 'usuario123')

    expect(input).toHaveValue('usuario123')
  })

  it('shows the error and ties it to the input', () => {
    render(<FormField id="email" label="Correo o usuario" error="Campo obligatorio" />)
    const input = screen.getByLabelText('Correo o usuario')

    expect(input).toBeInvalid()
    expect(input).toHaveAccessibleDescription('Campo obligatorio')
    expect(screen.getByRole('alert')).toHaveTextContent('Campo obligatorio')
  })
})
