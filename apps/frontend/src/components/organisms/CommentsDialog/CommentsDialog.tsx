import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import type { Comment } from '../../../api/posts'
import { Button } from '../../atoms/Button/Button'
import { Icon } from '../../atoms/Icon/Icon'
import { Textarea } from '../../atoms/Textarea/Textarea'
import { TextLink } from '../../atoms/TextLink/TextLink'
import { AuthorBadge } from '../../molecules/AuthorBadge/AuthorBadge'

type CommentsDialogProps = {
  title: string
  comments: Comment[]
  loading: boolean
  error?: string
  signedIn: boolean
  /** Resolves `false` when the comment was not saved. */
  onSubmit: (body: string) => Promise<boolean>
  onLoadMore?: () => void
  onClose: () => void
}

export function CommentsDialog(props: CommentsDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  const [body, setBody] = useState('')
  const [missing, setMissing] = useState(false)
  const [sending, setSending] = useState(false)
  const id = useId()
  // Signed out with text still typed: the session expired while writing.
  const unsent = !props.signedIn && body.trim() !== ''
  const draft = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (unsent) draft.current?.focus()
  }, [unsent])

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal()
  }, [])

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const text = body.trim()
    setMissing(!text)
    if (!text) {
      field.current?.focus()
      return
    }
    setSending(true)
    if (await props.onSubmit(text)) setBody('')
    setSending(false)
  }

  return (
    // Closing through the element itself returns focus to the button that opened it.
    <dialog
      ref={dialog}
      aria-labelledby={`${id}-title`}
      onClose={props.onClose}
      className="m-auto max-h-11/12 w-11/12 max-w-lg overflow-y-auto rounded-card border border-field-border bg-surface p-6 text-ink backdrop:bg-night/80"
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-4">
          <h2 id={`${id}-title`} className="text-lg font-medium wrap-break-word">
            Comentarios de {props.title}
          </h2>
          <Button
            variant="ghost"
            size="sm"
            aria-label="Cerrar"
            onClick={() => dialog.current?.close()}
          >
            <Icon name="close" size={20} />
          </Button>
        </div>

        <ul className="flex flex-col gap-4">
          {props.comments.map((comment) => (
            <li key={comment.id} className="flex flex-col gap-1">
              <AuthorBadge username={comment.author.username} />
              <p className="text-body-sm wrap-break-word whitespace-pre-line">{comment.body}</p>
            </li>
          ))}
        </ul>
        <p role="status" className="text-body-sm text-muted empty:sr-only">
          {props.loading
            ? 'Cargando comentarios…'
            : props.comments.length === 0 && !props.error && 'Todavía no hay comentarios.'}
        </p>
        {props.onLoadMore && (
          <Button variant="ghost" size="sm" onClick={props.onLoadMore}>
            Cargar más
          </Button>
        )}
        {props.error && (
          <p role="alert" className="text-body-sm text-danger">
            {props.error}
          </p>
        )}

        {props.signedIn ? (
          <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-2">
            <label htmlFor={`${id}-body`} className="text-label">
              Tu comentario
            </label>
            <Textarea
              ref={field}
              id={`${id}-body`}
              required
              rows={3}
              maxLength={500}
              value={body}
              onChange={(event) => setBody(event.target.value)}
              invalid={missing}
              aria-describedby={missing ? `${id}-missing` : undefined}
            />
            {missing && (
              <p id={`${id}-missing`} role="alert" className="text-body-sm text-danger">
                Escribe un comentario.
              </p>
            )}
            <Button type="submit" size="sm" disabled={sending}>
              Comentar
            </Button>
          </form>
        ) : null}
        {unsent && (
          <div className="flex flex-col gap-2">
            <p role="alert" className="text-body-sm text-danger">
              Tu sesión venció. Copia tu comentario antes de volver a entrar.
            </p>
            <label htmlFor={`${id}-draft`} className="text-label">
              Tu comentario sin enviar
            </label>
            <Textarea ref={draft} id={`${id}-draft`} readOnly rows={3} value={body} />
          </div>
        )}
        {!props.signedIn && (
          <p className="flex flex-wrap items-center gap-1 text-body-sm text-muted">
            <TextLink href="/login" variant="accent">
              Inicia sesión
            </TextLink>
            para comentar.
          </p>
        )}
      </div>
    </dialog>
  )
}
