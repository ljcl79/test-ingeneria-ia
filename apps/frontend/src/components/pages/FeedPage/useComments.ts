import { useRef, useState } from 'react'
import { errorMessage } from '../../../api/auth'
import { ApiError } from '../../../api/http'
import { addComment, listComments, type Comment, type Post } from '../../../api/posts'

type Thread = {
  post: Post
  comments: Comment[]
  total: number
  page: number
  loading: boolean
  error?: string
}

const merge = (current: Comment[], added: Comment[]) => [
  ...current,
  ...added.filter((comment) => !current.some(({ id }) => id === comment.id)),
]

/** The comments of the post whose dialog is open. */
export function useComments(onExpired: () => void, onAdded: (postId: string) => void) {
  const [thread, setThread] = useState<Thread>()
  const openId = useRef<string>(undefined)

  /** Applies a change only if that post's dialog is still the open one. */
  function change(postId: string, apply: (thread: Thread) => Partial<Thread>) {
    setThread((current) =>
      current?.post.id === postId ? { ...current, ...apply(current) } : current,
    )
  }

  async function load(postId: string, page: number) {
    change(postId, () => ({ loading: true, error: undefined }))
    try {
      const { items, total } = await listComments(postId, page)
      change(postId, ({ comments }) => ({
        comments: merge(comments, items),
        total,
        page,
        loading: false,
      }))
    } catch {
      change(postId, () => ({ loading: false, error: 'No pudimos cargar los comentarios.' }))
    }
  }

  function open(post: Post) {
    openId.current = post.id
    setThread({ post, comments: [], total: 0, page: 0, loading: true })
    void load(post.id, 1)
  }

  async function add(body: string) {
    const postId = openId.current!
    change(postId, () => ({ error: undefined }))
    try {
      const comment = await addComment(postId, body)
      change(postId, ({ comments, total }) => ({
        comments: merge(comments, [comment]),
        total: total + 1,
      }))
      onAdded(postId)
      return true
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) onExpired()
      else change(postId, () => ({ error: errorMessage(error, {}) }))
      return false
    }
  }

  return {
    thread,
    open,
    add,
    close: () => setThread(undefined),
    loadMore:
      thread && !thread.loading && thread.comments.length < thread.total
        ? () => void load(thread.post.id, thread.page + 1)
        : undefined,
  }
}
