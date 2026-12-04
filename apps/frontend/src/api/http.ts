// The backend is reached through the `/api` proxy set up in vite.config.ts.

export class ApiError extends Error {
  readonly status: number

  constructor(status: number) {
    super(`API answered ${status}`)
    this.status = status
  }
}

type Options = {
  method?: string
  body?: unknown
  token?: string | null
  signal?: AbortSignal
}

export async function request<T = void>(path: string, options: Options = {}): Promise<T> {
  const { method, body, token, signal } = options
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(`/api${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  })
  if (!response.ok) throw new ApiError(response.status)
  return (response.status === 204 ? undefined : await response.json()) as T
}
