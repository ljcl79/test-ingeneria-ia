import { useState, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { Button } from '../../atoms/Button/Button'
import { Icon } from '../../atoms/Icon/Icon'
import { FormField } from '../../molecules/FormField/FormField'
import { PasswordField } from '../../molecules/PasswordField/PasswordField'

export type RegisterValues = {
  name: string
  email: string
  password: string
}

type RegisterErrors = Partial<Record<'name' | 'email' | 'password' | 'confirmPassword', string>>

type RegisterFormProps = {
  onSubmit: (values: RegisterValues) => void
  submitting?: boolean
  /** Why the last submission failed. */
  error?: string
}

export const MIN_PASSWORD_LENGTH = 8

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(values: RegisterValues & { confirmPassword: string }): RegisterErrors {
  const errors: RegisterErrors = {}
  if (!values.name.trim()) errors.name = 'Ingresa tu nombre completo.'
  if (!values.email.trim()) errors.email = 'Ingresa tu correo electrónico.'
  else if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = 'Ingresa un correo válido.'
  if (values.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`
  }
  if (!values.confirmPassword) errors.confirmPassword = 'Repite tu contraseña.'
  else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Las contraseñas no coinciden.'
  }
  return errors
}

export function RegisterForm({ onSubmit, submitting = false, error }: RegisterFormProps) {
  const [errors, setErrors] = useState<RegisterErrors>({})

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const field = (key: string) => String(data.get(key) ?? '')
    const values = {
      name: field('name').trim(),
      email: field('email').trim(),
      password: field('password'),
      confirmPassword: field('confirmPassword'),
    }

    const found = validate(values)
    // Render the messages first, so the focused field is announced with its error.
    flushSync(() => setErrors(found))
    // `validate` adds errors in the order the fields appear on screen.
    const [firstInvalid] = Object.keys(found)
    if (firstInvalid) form.querySelector<HTMLInputElement>(`[name="${firstInvalid}"]`)?.focus()
    else onSubmit({ name: values.name, email: values.email, password: values.password })
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      <FormField
        dense
        required
        id="name"
        name="name"
        label="Nombre completo"
        placeholder="ej. Sofía Martínez"
        autoComplete="name"
        error={errors.name}
      />
      <FormField
        dense
        required
        id="email"
        name="email"
        type="email"
        label="Correo electrónico"
        placeholder="sofia@correo.com"
        autoComplete="email"
        error={errors.email}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <PasswordField
          dense
          required
        id="password"
          name="password"
          label="Contraseña"
          placeholder={`Mín. ${MIN_PASSWORD_LENGTH} caracteres`}
          autoComplete="new-password"
          error={errors.password}
        />
        <PasswordField
          dense
          required
        id="confirmPassword"
          name="confirmPassword"
          label="Confirmar contraseña"
          placeholder="Repite tu contraseña"
          autoComplete="new-password"
          error={errors.confirmPassword}
        />
      </div>

      {error && (
        <p role="alert" className="text-body-sm text-danger">
          {error}
        </p>
      )}

      <Button type="submit" fullWidth disabled={submitting} className="mt-1">
        Crear cuenta
        <Icon name="arrow-right" size={18} />
      </Button>
    </form>
  )
}
