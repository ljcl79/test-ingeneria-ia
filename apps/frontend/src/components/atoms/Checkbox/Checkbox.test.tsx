import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Checkbox } from './Checkbox'

describe('Checkbox', () => {
  it('toggles when the user clicks its label', async () => {
    render(<Checkbox label="Recordarme" />)
    const checkbox = screen.getByRole('checkbox', { name: 'Recordarme' })

    await userEvent.click(screen.getByText('Recordarme'))
    expect(checkbox).toBeChecked()

    await userEvent.click(checkbox)
    expect(checkbox).not.toBeChecked()
  })
})
