import type { InputHTMLAttributes, ReactNode } from 'react'
import { Input } from '../../atoms/Input/Input'
import { Label } from '../../atoms/Label/Label'

export type FormFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string
  label: string
  error?: string
  /** Content placed over the right end of the input, e.g. a visibility toggle. */
  endAdornment?: ReactNode
}

export function FormField({
  id,
  label,
  error,
  endAdornment,
  className = '',
  ...inputProps
}: FormFieldProps) {
  const errorId = `${id}-error`

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={endAdornment ? 'pr-12' : ''}
          {...inputProps}
        />
        {endAdornment && (
          <div className="absolute inset-y-0 right-3 flex items-center">
            {endAdornment}
          </div>
        )}
      </div>
      {error && (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
