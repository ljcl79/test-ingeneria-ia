import { useEffect, useState } from 'react'
import { ApiError } from '../../../api/http'
import { listPosts, type ListParams, type Post } from '../../../api/posts'

type State = {
  posts: Post[]
  total: number
  /** The request whose answer is shown, and whether it failed. */
  answered?: string
  failed: boolean
}

/**
 * The pages of the feed for the current filters. A new `version` loads again;
 * `onExpired` must drop the session, so the retry goes out anonymously.
 */
export function usePosts(params: ListParams, version: number, onExpired: () => void) {
  const [state, setState] = useState<State>({ posts: [], total: 0, failed: false })
  const { q, tags, sort, page } = params
  const key = JSON.stringify([q, tags, sort, page, version])

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const [q, tags, sort, page] = JSON.parse(key) as [string, string[], ListParams['sort'], number]
    const query = { q, tags, sort, page }

    async function load() {
      try {
        return await listPosts(query, signal)
      } catch (error) {
        if (!(error instanceof ApiError && error.status === 401) || signal.aborted) throw error
        onExpired()
        return listPosts(query, signal)
      }
    }

    load().then(
      ({ items, total }) => {
        // An answer for filters no longer in use is discarded.
        if (signal.aborted) return
        setState(({ posts }) => {
          const kept = page === 1 ? [] : posts
          const seen = new Set(kept.map((post) => post.id))
          return {
            posts: [...kept, ...items.filter((post) => !seen.has(post.id))],
            total,
            answered: key,
            failed: false,
          }
        })
      },
      () => {
        if (signal.aborted) return
        // A failed first page must not leave the results of other filters on screen.
        setState((previous) => ({
          ...previous,
          posts: page === 1 ? [] : previous.posts,
          answered: key,
          failed: true,
        }))
      },
    )
    return () => controller.abort()
  }, [key, onExpired])

  const loading = state.answered !== key

  /** Changes one post in place, e.g. its counters. */
  function update(id: string, change: (post: Post) => Post) {
    setState((previous) => ({
      ...previous,
      posts: previous.posts.map((post) => (post.id === id ? change(post) : post)),
    }))
  }

  return {
    posts: state.posts,
    total: state.total,
    loading,
    failed: !loading && state.failed,
    update,
  }
}
