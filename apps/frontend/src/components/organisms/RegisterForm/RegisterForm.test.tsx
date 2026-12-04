import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { RegisterForm } from './RegisterForm'

function setup(props: Partial<Parameters<typeof RegisterForm>[0]> = {}) {
  const onSubmit = vi.fn()
  render(<RegisterForm onSubmit={onSubmit} {...props} />)
  return { onSubmit }
}

type FillValues = { name?: string; email?: string; password?: string; confirm?: string }

async function fill({
  name = 'Sofía Martínez',
  email = 'sofia@correo.com',
  password = 'secret123',
  confirm = password,
}: FillValues = {}) {
  if (name) await userEvent.type(screen.getByLabelText('Nombre completo'), name)
  if (email) await userEvent.type(screen.getByLabelText('Correo electrónico'), email)
  if (password) await userEvent.type(screen.getByLabelText('Contraseña'), password)
  if (confirm) await userEvent.type(screen.getByLabelText('Confirmar contraseña'), confirm)
  await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }))
}

describe('RegisterForm', () => {
  it('submits the new account details', async () => {
    const { onSubmit } = setup()

    await fill()

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Sofía Martínez',
      email: 'sofia@correo.com',
      password: 'secret123',
    })
  })

  it('asks for every missing field instead of submitting', async () => {
    const { onSubmit } = setup()

    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }))

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByLabelText('Nombre completo')).toHaveAccessibleDescription(
      'Ingresa tu nombre completo.',
    )
    expect(screen.getByLabelText('Correo electrónico')).toHaveAccessibleDescription(
      'Ingresa tu correo electrónico.',
    )
    expect(screen.getByLabelText('Contraseña')).toHaveAccessibleDescription(
      'La contraseña debe tener al menos 8 caracteres.',
    )
    expect(screen.getByLabelText('Confirmar contraseña')).toHaveAccessibleDescription(
      'Repite tu contraseña.',
    )
  })

  it('rejects an invalid email and a short password', async () => {
    const { onSubmit } = setup()

    await fill({ email: 'sofia@', password: 'corta' })

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByLabelText('Correo electrónico')).toHaveAccessibleDescription(
      'Ingresa un correo válido.',
    )
    expect(screen.getByLabelText('Contraseña')).toHaveAccessibleDescription(
      'La contraseña debe tener al menos 8 caracteres.',
    )
  })

  it('requires the confirmation to match the password', async () => {
    const { onSubmit } = setup()

    await fill({ confirm: 'secret124' })

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByLabelText('Confirmar contraseña')).toHaveAccessibleDescription(
      'Las contraseñas no coinciden.',
    )
  })

  it('marks fields as required and focuses the first invalid one', async () => {
    setup()
    expect(screen.getByLabelText('Nombre completo')).toBeRequired()

    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }))

    expect(screen.getByLabelText('Nombre completo')).toHaveFocus()
  })

  it('blocks a second submission while one is in progress', () => {
    setup({ submitting: true })
    expect(screen.getByRole('button', { name: 'Crear cuenta' })).toBeDisabled()
  })
})
