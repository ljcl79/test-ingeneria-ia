import { Tag } from '../../atoms/Tag/Tag'
import { SearchField } from '../../molecules/SearchField/SearchField'

type FeedFiltersProps = {
  query: string
  onQueryChange: (query: string) => void
  tags: string[]
  selected: string[]
  onToggleTag: (tag: string) => void
  onClear: () => void
}

export function FeedFilters(props: FeedFiltersProps) {
  return (
    <div role="search" className="flex flex-col gap-4">
      <SearchField value={props.query} onChange={props.onQueryChange} />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label="Filtrar por etiqueta" className="flex flex-wrap gap-2">
          {props.tags.map((tag) => (
            <Tag
              key={tag}
              label={tag}
              selected={props.selected.includes(tag)}
              onToggle={() => props.onToggleTag(tag)}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={props.onClear}
          className="ml-auto rounded py-1 text-label text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Limpiar todo
        </button>
      </div>
    </div>
  )
}
