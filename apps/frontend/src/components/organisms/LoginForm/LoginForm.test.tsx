import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { LoginForm } from './LoginForm'

function setup(props: Partial<Parameters<typeof LoginForm>[0]> = {}) {
  const onSubmit = vi.fn()
  render(
    <LoginForm onSubmit={onSubmit} forgotPasswordHref="/recuperar" {...props} />,
  )
  return { onSubmit }
}

describe('LoginForm', () => {
  it('submits the credentials the user entered', async () => {
    const { onSubmit } = setup()

    await userEvent.type(screen.getByLabelText('Correo o usuario'), 'usuario123')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'secret123')
    await userEvent.click(screen.getByRole('checkbox', { name: 'Recordarme' }))
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    expect(onSubmit).toHaveBeenCalledWith({
      identifier: 'usuario123',
      password: 'secret123',
      remember: true,
    })
  })

  it('asks for the missing fields instead of submitting', async () => {
    const { onSubmit } = setup()

    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByLabelText('Correo o usuario')).toHaveAccessibleDescription(
      'Ingresa tu correo o usuario.',
    )
    expect(screen.getByLabelText('Contraseña')).toHaveAccessibleDescription(
      'Ingresa tu contraseña.',
    )
  })

  it('offers a way to recover the password', () => {
    setup()
    expect(screen.getByRole('link', { name: 'Olvidé mi contraseña' })).toHaveAttribute(
      'href',
      '/recuperar',
    )
  })

  it('marks fields as required and focuses the first invalid one', async () => {
    setup()
    expect(screen.getByLabelText('Correo o usuario')).toBeRequired()

    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    expect(screen.getByLabelText('Correo o usuario')).toHaveFocus()
  })

  it('blocks a second submission while one is in progress', () => {
    setup({ submitting: true })
    expect(screen.getByRole('button', { name: 'Iniciar sesión' })).toBeDisabled()
  })
})
