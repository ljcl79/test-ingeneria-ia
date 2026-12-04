import { vi } from 'vitest'

type Init = RequestInit & { headers?: Record<string, string> }
type Answer = [status: number, body?: unknown]
type Handler = (url: URL, init: Init) => Answer | Promise<Answer>

/** Stubs `fetch` by route (`"GET /posts"`, without the `/api` prefix) and records the calls. */
export function stubApi(routes: Record<string, Handler>) {
  const calls: { method: string; url: URL; init: Init }[] = []
  vi.stubGlobal('fetch', async (input: string, init: Init = {}) => {
    const url = new URL(input, 'http://test')
    const method = init.method ?? 'GET'
    calls.push({ method, url, init })
    const handler = routes[`${method} ${url.pathname.replace(/^\/api/, '')}`]
    const fallback: Answer = [200, { items: [], total: 0 }]
    const [status, body] = handler ? await handler(url, init) : fallback
    return new Response(status === 204 ? null : JSON.stringify(body ?? {}), { status })
  })
  return calls
}
