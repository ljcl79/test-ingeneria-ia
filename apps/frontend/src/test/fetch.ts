import { vi } from 'vitest'

/** Stubs `fetch`, answering each call in order with the given status and JSON body. */
export function stubFetch(...responses: [status: number, body?: unknown][]) {
  const fetchMock = vi.fn()
  for (const [status, body] of responses) {
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(body ?? {}), { status }))
  }
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}
