import { useState } from 'react'
import { errorMessage, signIn } from '../../../api/auth'
import { Icon } from '../../atoms/Icon/Icon'
import { TextLink } from '../../atoms/TextLink/TextLink'
import { LoginForm, type LoginValues } from '../../organisms/LoginForm/LoginForm'
import { SocialLogin, type SocialProvider } from '../../organisms/SocialLogin/SocialLogin'
import { AuthTemplate } from '../../templates/AuthTemplate/AuthTemplate'

const providers: SocialProvider[] = [
  { id: 'github', name: 'GitHub', iconSrc: '/github.svg' },
  { id: 'google', name: 'Google', iconSrc: '/google.svg' },
]

type LoginPageProps = {
  onSocialLogin?: (providerId: string) => void
}

export function LoginPage({ onSocialLogin = () => {} }: LoginPageProps) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string>()
  const [userName, setUserName] = useState<string>()

  async function handleLogin({ identifier, password, remember }: LoginValues) {
    setSubmitting(true)
    setError(undefined)
    setUserName(undefined)
    try {
      const user = await signIn(identifier.trim(), password, remember)
      setUserName(user.name)
    } catch (failure) {
      const rejected = 'Correo o contraseña incorrectos.'
      setError(errorMessage(failure, { 400: rejected, 401: rejected }))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthTemplate
      banner={{
        src: '/banner-login.png',
        alt: 'Mujer sonriente programando en su laptop en una oficina',
        width: 463,
        height: 636,
      }}
      title="Iniciar sesión"
      subtitle="¡Bienvenido! Inicia sesión en tu cuenta."
    >
      <LoginForm
        onSubmit={handleLogin}
        submitting={submitting}
        error={error}
        forgotPasswordHref="/recuperar-contrasena"
      />

      {/* Always mounted, so screen readers announce the text when it appears. */}
      <p role="status" className="text-body-sm text-accent empty:sr-only">
        {userName && `Sesión iniciada. ¡Hola, ${userName}!`}
      </p>

      <SocialLogin
        label="o continúa con otras cuentas"
        providers={providers}
        onSelect={onSocialLogin}
      />

      <p className="flex flex-col items-center gap-1 text-body-sm text-muted">
        ¿Aún no tienes cuenta?
        <TextLink href="/registro" variant="accent">
          ¡Crea tu cuenta!
          <Icon name="clipboard-add" size={16} />
        </TextLink>
      </p>
    </AuthTemplate>
  )
}
