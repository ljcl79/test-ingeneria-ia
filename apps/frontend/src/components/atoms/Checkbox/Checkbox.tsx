import type { InputHTMLAttributes } from 'react'
import { Icon } from '../Icon/Icon'

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label: string
}

export function Checkbox({ label, className = '', ...props }: CheckboxProps) {
  return (
    <label
      className={`inline-flex cursor-pointer items-center gap-2 text-body-sm text-muted ${className}`}
    >
      <span className="relative inline-flex size-4.5 shrink-0">
        <input
          type="checkbox"
          className="peer size-4.5 cursor-pointer appearance-none rounded border border-placeholder bg-field transition-colors checked:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          {...props}
        />
        <Icon
          name="check"
          size={14}
          strokeWidth={3}
          className="pointer-events-none absolute inset-0 m-auto text-ink opacity-0 peer-checked:opacity-100"
        />
      </span>
      {label}
    </label>
  )
}
