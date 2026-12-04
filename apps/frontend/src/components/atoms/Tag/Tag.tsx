import { Icon } from '../Icon/Icon'

type TagProps = {
  label: string
  selected: boolean
  onToggle: () => void
}

export function Tag({ label, selected, onToggle }: TagProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-label transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${selected ? 'border-control-border bg-field-border text-ink' : 'border-ink bg-ink text-night'}`}
    >
      {label}
      {selected && <Icon name="close" size={14} />}
    </button>
  )
}
