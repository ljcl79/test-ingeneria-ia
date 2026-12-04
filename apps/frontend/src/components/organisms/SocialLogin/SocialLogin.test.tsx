import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SocialLogin } from './SocialLogin'

const providers = [
  { id: 'github', name: 'GitHub', iconSrc: '/github.svg' },
  { id: 'google', name: 'Google', iconSrc: '/google.svg' },
]

describe('SocialLogin', () => {
  it('lists every provider and reports the one chosen', async () => {
    const onSelect = vi.fn()
    render(
      <SocialLogin
        label="o continúa con otras cuentas"
        providers={providers}
        onSelect={onSelect}
      />,
    )

    expect(screen.getByText('o continúa con otras cuentas')).toBeInTheDocument()
    expect(screen.getAllByRole('button')).toHaveLength(2)

    await userEvent.click(screen.getByRole('button', { name: 'Google' }))

    expect(onSelect).toHaveBeenCalledWith('google')
  })
})
