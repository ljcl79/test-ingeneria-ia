import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { findViolations } from '../../../test/axe'
import { RegisterPage } from './RegisterPage'

describe('RegisterPage accessibility', () => {
  it('has no automatically detectable violations', async () => {
    const { container } = render(<RegisterPage />)
    expect(await findViolations(container)).toEqual([])
  })

  it('has none while showing validation errors', async () => {
    const { container } = render(<RegisterPage />)
    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }))
    expect(await findViolations(container)).toEqual([])
  })
})
