export type Sort = 'recent' | 'popular'

type SortTabsProps = {
  value: Sort
  onChange: (value: Sort) => void
}

const options: [Sort, string][] = [
  ['recent', 'Recientes'],
  ['popular', 'Populares'],
]

export function SortTabs({ value, onChange }: SortTabsProps) {
  return (
    <div role="group" aria-label="Ordenar publicaciones" className="flex justify-center gap-8">
      {options.map(([option, label]) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          className={`border-b-2 pb-1.5 text-action transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${value === option ? 'border-accent text-accent' : 'border-transparent text-muted hover:text-ink'}`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
