import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { ApiError } from '../../../api/http'
import { like, listTags, share, unlike, type Post } from '../../../api/posts'
import * as session from '../../../api/session'
import { Button } from '../../atoms/Button/Button'
import { TextLink } from '../../atoms/TextLink/TextLink'
import { SortTabs, type Sort } from '../../molecules/SortTabs/SortTabs'
import { CommentsDialog } from '../../organisms/CommentsDialog/CommentsDialog'
import { FeedFilters } from '../../organisms/FeedFilters/FeedFilters'
import { PostList } from '../../organisms/PostList/PostList'
import { SideNav } from '../../organisms/SideNav/SideNav'
import { FeedTemplate } from '../../templates/FeedTemplate/FeedTemplate'
import { useComments } from './useComments'
import { usePosts } from './usePosts'

const SEARCH_DELAY = 300

const signInToLike = (
  <>
    <TextLink href="/login" variant="accent">
      Inicia sesión
    </TextLink>{' '}
    para dar like.
  </>
)

export function FeedPage() {
  const [signedIn, setSignedIn] = useState(() => session.getToken() !== null)
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<string[]>([])
  const [sort, setSort] = useState<Sort>('recent')
  const [page, setPage] = useState(1)
  const [version, setVersion] = useState(0)
  const [tags, setTags] = useState<string[]>([])
  const [notice, setNotice] = useState<{ postId: string; content: ReactNode }>()
  const liking = useRef(new Set<string>())

  const dropSession = useCallback(() => {
    session.clear()
    setSignedIn(false)
  }, [])

  const feed = usePosts({ q: search, tags: selected, sort, page }, version, dropSession)
  const comments = useComments(dropSession, (postId) =>
    feed.update(postId, (post) => ({ ...post, commentCount: post.commentCount + 1 })),
  )

  useEffect(() => {
    // Without tags the feed still works, only the filter chips are missing.
    listTags().then(
      ({ items }) => setTags(items),
      () => {},
    )
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.trim() !== search) {
        setSearch(query.trim())
        setPage(1)
      }
    }, SEARCH_DELAY)
    return () => clearTimeout(timer)
  }, [query, search])

  function toggleTag(tag: string) {
    setSelected((current) =>
      current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag],
    )
    setPage(1)
  }

  function clearFilters() {
    setQuery('')
    setSearch('')
    setSelected([])
    setPage(1)
  }

  function signOut() {
    dropSession()
    setNotice(undefined)
    setPage(1)
    // Reload, so the likes of the previous user are no longer marked.
    setVersion((current) => current + 1)
  }

  const flip = (post: Post, liked: boolean): Post =>
    post.likedByMe === liked
      ? post
      : { ...post, likedByMe: liked, likeCount: post.likeCount + (liked ? 1 : -1) }

  async function handleLike({ id, likedByMe }: Post) {
    if (!signedIn) {
      setNotice({ postId: id, content: signInToLike })
      return
    }
    if (liking.current.has(id)) return
    liking.current.add(id)
    setNotice(undefined)
    // Show the change at once and undo it if it is not saved.
    feed.update(id, (post) => flip(post, !likedByMe))
    try {
      await (likedByMe ? unlike(id) : like(id))
    } catch (error) {
      feed.update(id, (post) => flip(post, likedByMe))
      const expired = error instanceof ApiError && error.status === 401
      if (expired) dropSession()
      setNotice({ postId: id, content: expired ? signInToLike : 'No pudimos guardar tu like.' })
    } finally {
      liking.current.delete(id)
    }
  }

  async function handleShare({ id }: Post) {
    try {
      await navigator.clipboard.writeText(`${location.origin}/?post=${id}`)
    } catch {
      setNotice({ postId: id, content: 'No pudimos copiar el enlace.' })
      return
    }
    setNotice({ postId: id, content: 'Enlace copiado' })
    try {
      const { shareCount } = await share(id)
      feed.update(id, (post) => ({ ...post, shareCount }))
    } catch {
      // The link was copied; only the counter stays as it was.
    }
  }

  const { thread } = comments

  return (
    <FeedTemplate nav={<SideNav signedIn={signedIn} onSignOut={signOut} />}>
      <FeedFilters
        query={query}
        onQueryChange={setQuery}
        tags={tags}
        selected={selected}
        onToggleTag={toggleTag}
        onClear={clearFilters}
      />
      <SortTabs
        value={sort}
        onChange={(next) => {
          setSort(next)
          setPage(1)
        }}
      />

      <PostList
        posts={feed.posts}
        notice={notice}
        onLike={handleLike}
        onShare={handleShare}
        onComment={comments.open}
      />

      <p role="status" className="text-center text-body-sm text-muted empty:sr-only">
        {feed.loading
          ? 'Cargando publicaciones…'
          : !feed.failed && feed.posts.length === 0 && 'No encontramos publicaciones.'}
      </p>
      {feed.failed && (
        <div className="flex flex-col items-center gap-2">
          <p role="alert" className="text-body-sm text-danger">
            No pudimos cargar las publicaciones.
          </p>
          <Button variant="outline" size="sm" onClick={() => setVersion((current) => current + 1)}>
            Reintentar
          </Button>
        </div>
      )}
      {!feed.loading && !feed.failed && feed.posts.length < feed.total && (
        <Button variant="outline" size="sm" onClick={() => setPage((current) => current + 1)}>
          Cargar más
        </Button>
      )}

      {thread && (
        <CommentsDialog
          key={thread.post.id}
          title={thread.post.title}
          comments={thread.comments}
          loading={thread.loading}
          error={thread.error}
          signedIn={signedIn}
          onSubmit={comments.add}
          onLoadMore={comments.loadMore}
          onClose={comments.close}
        />
      )}
    </FeedTemplate>
  )
}
