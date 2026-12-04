import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { stubFetch } from '../../../test/fetch'
import { RegisterPage } from './RegisterPage'

describe('RegisterPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    sessionStorage.clear()
  })

  async function createAccount() {
    await userEvent.type(screen.getByLabelText('Nombre completo'), 'Sofía Martínez')
    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'sofia@correo.com')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'secret123')
    await userEvent.type(screen.getByLabelText('Confirmar contraseña'), 'secret123')
    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }))
  }

  it('creates the account, signs in and moves on', async () => {
    const fetchMock = stubFetch([201], [201, { accessToken: 'abc' }], [200, { name: 'Sofía' }])
    const onSuccess = vi.fn()
    render(<RegisterPage onSuccess={onSuccess} />)

    expect(screen.getByRole('heading', { name: 'Crear cuenta' })).toBeInTheDocument()
    await createAccount()

    await waitFor(() => expect(onSuccess).toHaveBeenCalledOnce())
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/users')
    expect(JSON.parse(init.body)).toEqual({
      name: 'Sofía Martínez',
      email: 'sofia@correo.com',
      password: 'secret123',
    })
    expect(sessionStorage.getItem('accessToken')).toBe('abc')
  })

  it.each([
    [409, 'Ese correo ya está registrado.'],
    [400, 'Revisa los datos ingresados.'],
    [500, 'No pudimos completar la solicitud. Inténtalo de nuevo.'],
  ])('explains a %i answer', async (status, message) => {
    stubFetch([status])
    render(<RegisterPage />)
    await createAccount()

    expect(await screen.findByRole('alert')).toHaveTextContent(message)
    expect(screen.getByRole('button', { name: 'Crear cuenta' })).toBeEnabled()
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
    expect(screen.getByRole('link', { name: '¡Inicia sesión!' })).toHaveAttribute('href', '/login')
  })
})
