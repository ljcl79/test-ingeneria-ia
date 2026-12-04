import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { stubFetch } from '../../../test/fetch'
import { LoginPage } from './LoginPage'

describe('LoginPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
    sessionStorage.clear()
  })

  async function signIn(identifier = 'ana@x.com', { remember = false } = {}) {
    await userEvent.type(screen.getByLabelText('Correo o usuario'), identifier)
    await userEvent.type(screen.getByLabelText('Contraseña'), 'secret123')
    if (remember) await userEvent.click(screen.getByRole('checkbox', { name: 'Recordarme' }))
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))
  }

  it('signs in by username when there is no @', async () => {
    const fetchMock = stubFetch([201, { accessToken: 'abc' }], [200, { name: 'Ana' }])
    render(<LoginPage onSuccess={() => {}} />)
    await signIn('usuario123')

    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      username: 'usuario123',
      password: 'secret123',
    })
  })

  it('signs in against the API and moves on', async () => {
    const fetchMock = stubFetch([201, { accessToken: 'abc' }], [200, { name: 'Ana' }])
    const onSuccess = vi.fn()
    render(<LoginPage onSuccess={onSuccess} />)

    expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument()
    await signIn()

    await waitFor(() => expect(onSuccess).toHaveBeenCalledOnce())
    const [[tokenUrl, tokenInit], [meUrl, meInit]] = fetchMock.mock.calls
    expect(tokenUrl).toBe('/api/auth/tokens')
    expect(JSON.parse(tokenInit.body)).toEqual({ email: 'ana@x.com', password: 'secret123' })
    expect(meUrl).toBe('/api/users/me')
    expect(meInit.headers.Authorization).toBe('Bearer abc')
    expect(sessionStorage.getItem('accessToken')).toBe('abc')
    expect(localStorage.getItem('accessToken')).toBeNull()
  })

  it('keeps the session across visits when asked to remember it', async () => {
    stubFetch([201, { accessToken: 'abc' }], [200, { name: 'Ana' }])
    const onSuccess = vi.fn()
    render(<LoginPage onSuccess={onSuccess} />)
    await signIn('ana@x.com', { remember: true })

    await waitFor(() => expect(onSuccess).toHaveBeenCalledOnce())
    expect(localStorage.getItem('accessToken')).toBe('abc')
  })

  it.each([
    [401, 'Usuario o contraseña incorrectos.'],
    [400, 'Usuario o contraseña incorrectos.'],
    [500, 'No pudimos completar la solicitud. Inténtalo de nuevo.'],
  ])('explains a %i answer', async (status, message) => {
    stubFetch([status])
    render(<LoginPage />)
    await signIn()

    expect(await screen.findByRole('alert')).toHaveTextContent(message)
    expect(screen.getByRole('button', { name: 'Iniciar sesión' })).toBeEnabled()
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
