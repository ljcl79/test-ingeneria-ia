import { ApiError, request } from './http'
import * as session from './session'

export function createUser(user: { name: string; email: string; password: string }) {
  return request('/users', { method: 'POST', body: user })
}

/** Signs in with an email or a username, keeps the token and returns the user. */
export async function signIn(identifier: string, password: string, remember = false) {
  const key = identifier.includes('@') ? 'email' : 'username'
  const { accessToken } = await request<{ accessToken: string }>('/auth/tokens', {
    method: 'POST',
    body: { [key]: identifier, password },
  })
  const user = await request<{ name: string }>('/users/me', { token: accessToken })
  session.save(accessToken, remember)
  return user
}

/** Message for a failed request; `byStatus` covers the answers the form can explain. */
export function errorMessage(error: unknown, byStatus: Record<number, string>) {
  if (error instanceof ApiError && byStatus[error.status]) return byStatus[error.status]
  return 'No pudimos completar la solicitud. Inténtalo de nuevo.'
}
