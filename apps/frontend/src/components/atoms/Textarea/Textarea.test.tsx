import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Textarea } from './Textarea'

describe('Textarea', () => {
  it('takes text and reports when it is invalid', async () => {
    render(<Textarea aria-label="Nota" invalid />)

    const field = screen.getByRole('textbox', { name: 'Nota' })
    await userEvent.type(field, 'hola')
    expect(field).toHaveValue('hola')
    expect(field).toHaveAttribute('aria-invalid', 'true')
  })
})
