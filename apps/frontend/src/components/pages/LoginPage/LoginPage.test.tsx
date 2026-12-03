import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { LoginPage } from './LoginPage'

describe('LoginPage', () => {
  it('logs the user in with the credentials entered', async () => {
    const onLogin = vi.fn()
    render(<LoginPage onLogin={onLogin} />)

    expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument()

    await userEvent.type(screen.getByLabelText('Correo o usuario'), 'usuario123')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'secret123')
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    expect(onLogin).toHaveBeenCalledWith({
      identifier: 'usuario123',
      password: 'secret123',
      remember: false,
    })
  })

  it('offers GitHub and Google sign-in', async () => {
    const onSocialLogin = vi.fn()
    render(<LoginPage onSocialLogin={onSocialLogin} />)

    await userEvent.click(screen.getByRole('button', { name: 'GitHub' }))
    await userEvent.click(screen.getByRole('button', { name: 'Google' }))

    expect(onSocialLogin.mock.calls).toEqual([['github'], ['google']])
  })

  it('links to account creation', () => {
    render(<LoginPage />)
    expect(screen.getByRole('link', { name: '¡Crea tu cuenta!' })).toHaveAttribute(
      'href',
      '/registro',
    )
  })
})
