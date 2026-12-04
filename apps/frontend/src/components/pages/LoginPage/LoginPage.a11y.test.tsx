import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { findViolations } from '../../../test/axe'
import { LoginPage } from './LoginPage'

describe('LoginPage accessibility', () => {
  it('has no automatically detectable violations', async () => {
    const { container } = render(<LoginPage />)
    expect(await findViolations(container)).toEqual([])
  })

  it('has none while showing validation errors', async () => {
    const { container } = render(<LoginPage />)
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))
    expect(await findViolations(container)).toEqual([])
  })
})
