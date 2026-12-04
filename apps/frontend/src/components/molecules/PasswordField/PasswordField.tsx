import { useState } from 'react'
import { Icon } from '../../atoms/Icon/Icon'
import { FormField, type FormFieldProps } from '../FormField/FormField'

type PasswordFieldProps = Omit<FormFieldProps, 'type' | 'endAdornment'>

export function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)

  return (
    <FormField
      {...props}
      type={visible ? 'text' : 'password'}
      endAdornment={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          aria-pressed={visible}
          className="flex size-8 items-center justify-center rounded-field text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
        >
          <Icon name={visible ? 'eye-off' : 'eye'} size={16} />
        </button>
      }
    />
  )
}
