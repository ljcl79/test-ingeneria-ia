import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { stubApi } from '../../../test/api'
import { aComment, aPost } from '../../../test/posts'
import { FeedPage } from './FeedPage'

const page = (items = [aPost()], total = items.length) => ({
  items,
  page: 1,
  limit: 6,
  total,
})

const card = (name = 'Botones táctiles') => screen.findByRole('article', { name })
const like = async (name: string) =>
  userEvent.click(within(await card()).getByRole('button', { name }))
const signedIn = () => sessionStorage.setItem('accessToken', 'abc')

describe('FeedPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    sessionStorage.clear()
    localStorage.clear()
  })

  it('shows the posts and the tags', async () => {
    stubApi({ 'GET /posts': () => [200, page()], 'GET /tags': () => [200, { items: ['CSS'] }] })
    render(<FeedPage />)

    expect(await card()).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'CSS' })).toBeInTheDocument()
  })

  it('lets a failed load be retried', async () => {
    let calls = 0
    stubApi({ 'GET /posts': () => (calls++ ? [200, page()] : [500]) })
    render(<FeedPage />)

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar')
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await card()).toBeInTheDocument()
  })

  it('says when nothing matches', async () => {
    stubApi({ 'GET /posts': () => [200, page([])] })
    render(<FeedPage />)
    expect(await screen.findByText('No encontramos publicaciones.')).toBeInTheDocument()
  })

  it('appends the next page', async () => {
    stubApi({
      'GET /posts': (url) =>
        url.searchParams.get('page') === '2'
          ? [200, page([aPost({ id: 'p2', title: 'Panel' })], 2)]
          : [200, page([aPost()], 2)],
    })
    render(<FeedPage />)
    await card()
    await userEvent.click(screen.getByRole('button', { name: 'Cargar más' }))

    expect(await card('Panel')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(2)
    expect(screen.queryByRole('button', { name: 'Cargar más' })).not.toBeInTheDocument()
  })

  it('sends search, tags and order to the API', async () => {
    const calls = stubApi({
      'GET /posts': () => [200, page()],
      'GET /tags': () => [200, { items: ['CSS'] }],
    })
    render(<FeedPage />)
    await userEvent.click(await screen.findByRole('button', { name: 'CSS' }))
    await userEvent.click(screen.getByRole('button', { name: 'Populares' }))
    await userEvent.type(screen.getByRole('searchbox'), 'foco')

    await waitFor(() => expect(calls.at(-1)?.url.searchParams.get('q')).toBe('foco'))
    const params = calls.at(-1)!.url.searchParams
    expect(params.getAll('tag')).toEqual(['CSS'])
    expect(params.get('sort')).toBe('popular')
  })

  it('ignores an answer that arrives after the filters changed', async () => {
    let release = () => {}
    const slow = new Promise<void>((resolve) => (release = resolve))
    stubApi({
      'GET /posts': async (url) => {
        if (url.searchParams.get('sort') === 'popular') {
          return [200, page([aPost({ title: 'Nuevo' })])]
        }
        await slow
        return [200, page([aPost({ title: 'Viejo' })])]
      },
    })
    render(<FeedPage />)
    await userEvent.click(screen.getByRole('button', { name: 'Populares' }))
    await card('Nuevo')
    release()
    await new Promise((resolve) => setTimeout(resolve, 20))

    expect(screen.queryByRole('article', { name: 'Viejo' })).not.toBeInTheDocument()
  })

  it('drops an expired session and shows the feed anyway', async () => {
    signedIn()
    stubApi({
      'GET /posts': (_url, init) => (init.headers?.Authorization ? [401] : [200, page()]),
    })
    render(<FeedPage />)

    expect(await card()).toBeInTheDocument()
    expect(sessionStorage.getItem('accessToken')).toBeNull()
    expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toBeInTheDocument()
  })

  it('asks anonymous visitors to sign in before liking', async () => {
    const calls = stubApi({ 'GET /posts': () => [200, page()] })
    render(<FeedPage />)
    await like('Me gusta 4')

    const status = within(await card()).getByRole('status')
    expect(status).toHaveTextContent('para dar like')
    expect(within(status).getByRole('link', { name: 'Inicia sesión' })).toHaveAttribute('href', '/login')
    expect(calls.some((call) => call.method === 'PUT')).toBe(false)
  })

  it('likes once however fast it is clicked, then unlikes', async () => {
    signedIn()
    let release = () => {}
    const saved = new Promise<void>((resolve) => (release = resolve))
    const calls = stubApi({
      'GET /posts': () => [200, page()],
      'PUT /posts/p1/likes/me': async () => {
        await saved
        return [204]
      },
      'DELETE /posts/p1/likes/me': () => [204],
    })
    const writes = () => calls.filter((call) => call.method !== 'GET').map((call) => call.method)
    render(<FeedPage />)
    const button = within(await card()).getByRole('button', { name: 'Me gusta 4' })
    await userEvent.dblClick(button)

    expect(button).toHaveAccessibleName('Me gusta 5')
    expect(writes()).toEqual(['PUT'])
    release()
    await new Promise((resolve) => setTimeout(resolve, 20))
    await userEvent.click(button)
    expect(button).toHaveAccessibleName('Me gusta 4')
    expect(writes()).toEqual(['PUT', 'DELETE'])
  })

  it('undoes a like that could not be saved', async () => {
    signedIn()
    stubApi({ 'GET /posts': () => [200, page()], 'PUT /posts/p1/likes/me': () => [500] })
    render(<FeedPage />)
    await like('Me gusta 4')

    expect(await within(await card()).findByText('No pudimos guardar tu like.')).toBeInTheDocument()
    expect(within(await card()).getByRole('button', { name: 'Me gusta 4', pressed: false })).toBeInTheDocument()
  })

  it('becomes anonymous when liking with an expired session', async () => {
    signedIn()
    stubApi({ 'GET /posts': () => [200, page()], 'PUT /posts/p1/likes/me': () => [401] })
    render(<FeedPage />)
    await like('Me gusta 4')

    expect(await screen.findByRole('link', { name: 'Iniciar sesión' })).toBeInTheDocument()
    expect(sessionStorage.getItem('accessToken')).toBeNull()
  })

  it('copies the link of a shared post and counts the share', async () => {
    const user = userEvent.setup()
    stubApi({
      'GET /posts': () => [200, page()],
      'POST /posts/p1/shares': () => [201, { shareCount: 3 }],
    })
    render(<FeedPage />)
    await user.click(within(await card()).getByRole('button', { name: 'Compartir 2' }))

    expect(await screen.findByText('Enlace copiado')).toBeInTheDocument()
    expect(await navigator.clipboard.readText()).toBe(`${location.origin}/?post=p1`)
    expect(await screen.findByRole('button', { name: 'Compartir 3' })).toBeInTheDocument()
  })

  it('reads and adds comments', async () => {
    signedIn()
    const calls = stubApi({
      'GET /posts': () => [200, page()],
      'GET /posts/p1/comments': () => [200, page([aComment()] as never)],
      'POST /posts/p1/comments': () => [201, aComment({ id: 'c2', body: 'genial' })],
    })
    render(<FeedPage />)
    await userEvent.click(within(await card()).getByRole('button', { name: 'Comentar 1' }))
    const dialog = await screen.findByRole('dialog')
    expect(await within(dialog).findByText('¡Qué buen trabajo!')).toBeInTheDocument()

    await userEvent.type(within(dialog).getByRole('textbox'), 'genial')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Comentar' }))

    expect(await within(dialog).findByText('genial', { selector: 'p' })).toBeInTheDocument()
    expect(JSON.parse(calls.at(-1)!.init.body as string)).toEqual({ body: 'genial' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cerrar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Comentar 2' })).toBeInTheDocument()
  })

  it('keeps the typed comment when the session expires while sending it', async () => {
    signedIn()
    stubApi({
      'GET /posts': () => [200, page()],
      'POST /posts/p1/comments': () => [401],
    })
    render(<FeedPage />)
    await userEvent.click(within(await card()).getByRole('button', { name: 'Comentar 1' }))
    const dialog = await screen.findByRole('dialog')
    await userEvent.type(within(dialog).getByRole('textbox'), 'texto largo')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Comentar' }))

    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Tu sesión venció')
    const draft = within(dialog).getByRole('textbox', { name: 'Tu comentario sin enviar' })
    expect(draft).toHaveValue('texto largo')
    expect(draft).toHaveAttribute('readonly')
    expect(draft).toHaveFocus()
    expect(within(dialog).getByRole('link', { name: 'Inicia sesión' })).toBeInTheDocument()
  })

  it('signs out', async () => {
    signedIn()
    stubApi({ 'GET /posts': () => [200, page()] })
    render(<FeedPage />)
    await userEvent.click(screen.getByRole('button', { name: 'Salir' }))

    expect(sessionStorage.getItem('accessToken')).toBeNull()
    expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toBeInTheDocument()
  })
})
