// The backend is reached through the `/api` proxy set up in vite.config.ts.

export class ApiError extends Error {
  readonly status: number

  constructor(status: number) {
    super(`API answered ${status}`)
    this.status = status
  }
}

async function request<T>(path: string, init: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, init)
  if (!response.ok) throw new ApiError(response.status)
  return response.json() as Promise<T>
}

function postJson<T>(path: string, body: unknown) {
  return request<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

export function createUser(user: { name: string; email: string; password: string }) {
  return postJson('/users', user)
}

/** Signs in, keeps the token (beyond the browser session only if `remember`) and returns the user. */
export async function signIn(email: string, password: string, remember = false) {
  const { accessToken } = await postJson<{ accessToken: string }>('/auth/tokens', {
    email,
    password,
  })
  const user = await request<{ name: string }>('/users/me', {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  localStorage.removeItem('accessToken')
  sessionStorage.removeItem('accessToken')
  ;(remember ? localStorage : sessionStorage).setItem('accessToken', accessToken)
  return user
}

/** Message for a failed request; `byStatus` covers the answers the form can explain. */
export function errorMessage(error: unknown, byStatus: Record<number, string>) {
  if (error instanceof ApiError && byStatus[error.status]) return byStatus[error.status]
  return 'No pudimos completar la solicitud. Inténtalo de nuevo.'
}
