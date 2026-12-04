import { useState, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { Button } from '../../atoms/Button/Button'
import { Checkbox } from '../../atoms/Checkbox/Checkbox'
import { Icon } from '../../atoms/Icon/Icon'
import { TextLink } from '../../atoms/TextLink/TextLink'
import { FormField } from '../../molecules/FormField/FormField'
import { PasswordField } from '../../molecules/PasswordField/PasswordField'

export type LoginValues = {
  identifier: string
  password: string
  remember: boolean
}

type LoginErrors = Partial<Record<'identifier' | 'password', string>>

type LoginFormProps = {
  onSubmit: (values: LoginValues) => void
  forgotPasswordHref: string
  submitting?: boolean
  /** Why the last submission failed. */
  error?: string
}

function validate({ identifier, password }: LoginValues): LoginErrors {
  const errors: LoginErrors = {}
  if (!identifier.trim()) errors.identifier = 'Ingresa tu correo o usuario.'
  if (!password) errors.password = 'Ingresa tu contraseña.'
  return errors
}

export function LoginForm({
  onSubmit,
  forgotPasswordHref,
  submitting = false,
  error,
}: LoginFormProps) {
  const [errors, setErrors] = useState<LoginErrors>({})

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const values: LoginValues = {
      identifier: String(data.get('identifier') ?? ''),
      password: String(data.get('password') ?? ''),
      remember: data.get('remember') === 'on',
    }

    const found = validate(values)
    // Render the messages first, so the focused field is announced with its error.
    flushSync(() => setErrors(found))
    const [firstInvalid] = Object.keys(found)
    if (firstInvalid) form.querySelector<HTMLInputElement>(`[name="${firstInvalid}"]`)?.focus()
    else onSubmit(values)
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
      <FormField
        required
        id="identifier"
        name="identifier"
        label="Correo o usuario"
        placeholder="usuario123"
        autoComplete="username"
        error={errors.identifier}
      />
      <PasswordField
        required
        id="password"
        name="password"
        label="Contraseña"
        autoComplete="current-password"
        error={errors.password}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Checkbox name="remember" label="Recordarme" />
        <TextLink href={forgotPasswordHref}>Olvidé mi contraseña</TextLink>
      </div>

      {error && (
        <p role="alert" className="text-body-sm text-danger">
          {error}
        </p>
      )}

      <Button type="submit" fullWidth disabled={submitting}>
        Iniciar sesión
        <Icon name="arrow-right" size={18} />
      </Button>
    </form>
  )
}
