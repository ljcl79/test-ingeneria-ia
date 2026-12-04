import { Icon } from '../../atoms/Icon/Icon'
import { Input } from '../../atoms/Input/Input'

type SearchFieldProps = {
  value: string
  onChange: (value: string) => void
}

export function SearchField({ value, onChange }: SearchFieldProps) {
  return (
    <label className="relative block">
      <span className="sr-only">Buscar publicaciones</span>
      <Icon name="search" size={18} className="absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
      <Input
        type="search"
        value={value}
        maxLength={100}
        placeholder="¿Qué estás buscando?"
        onChange={(event) => onChange(event.target.value)}
        className="bg-surface! pl-11"
      />
    </label>
  )
}
