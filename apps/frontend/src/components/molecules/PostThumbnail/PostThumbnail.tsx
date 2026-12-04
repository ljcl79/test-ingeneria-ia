import { useState } from 'react'
import { Icon } from '../../atoms/Icon/Icon'

type PostThumbnailProps = {
  src: string | null
  title: string
}

export function PostThumbnail({ src, title }: PostThumbnailProps) {
  // Remembering which source failed lets a new one be tried.
  const [failed, setFailed] = useState<string>()

  return (
    <div className="bg-field p-4">
      {src && src !== failed ? (
        <img
          src={src}
          alt={`Vista previa de ${title}`}
          loading="lazy"
          onError={() => setFailed(src)}
          className="h-44 w-full rounded-field object-cover"
        />
      ) : (
        <div className="flex h-44 w-full flex-col items-center justify-center gap-2 rounded-field bg-panel text-muted">
          <Icon name="image-off" size={32} />
          <p className="text-label">Sin vista previa</p>
        </div>
      )}
    </div>
  )
}
