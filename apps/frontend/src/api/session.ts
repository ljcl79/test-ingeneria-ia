const KEY = 'accessToken'

export function getToken() {
  return sessionStorage.getItem(KEY) ?? localStorage.getItem(KEY)
}

export function clear() {
  localStorage.removeItem(KEY)
  sessionStorage.removeItem(KEY)
}

/** Keeps the token beyond the browser session only if `remember`. */
export function save(token: string, remember: boolean) {
  clear()
  ;(remember ? localStorage : sessionStorage).setItem(KEY, token)
}
