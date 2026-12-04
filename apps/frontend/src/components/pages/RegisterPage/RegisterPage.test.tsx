import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { RegisterPage } from './RegisterPage'

describe('RegisterPage', () => {
  it('creates an account with the details entered', async () => {
    const onRegister = vi.fn()
    render(<RegisterPage onRegister={onRegister} />)

    expect(screen.getByRole('heading', { name: 'Crear cuenta' })).toBeInTheDocument()

    await userEvent.type(screen.getByLabelText('Nombre completo'), 'Sofía Martínez')
    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'sofia@correo.com')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'secret123')
    await userEvent.type(screen.getByLabelText('Confirmar contraseña'), 'secret123')
    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }))

    expect(onRegister).toHaveBeenCalledWith({
      name: 'Sofía Martínez',
      email: 'sofia@correo.com',
      password: 'secret123',
    })
  })

  it('offers GitHub and Google sign-up', async () => {
    const onSocialLogin = vi.fn()
    render(<RegisterPage onSocialLogin={onSocialLogin} />)

    expect(screen.getByText('o regístrate con otras cuentas')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'GitHub' }))
    await userEvent.click(screen.getByRole('button', { name: 'Google' }))

    expect(onSocialLogin.mock.calls).toEqual([['github'], ['google']])
  })

  it('links back to the login page', () => {
    render(<RegisterPage />)
    expect(screen.getByRole('link', { name: '¡Inicia sesión!' })).toHaveAttribute('href', '/')
  })
})
