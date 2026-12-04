import { useState } from 'react'
import { createUser, errorMessage, signIn } from '../../../api/auth'
import { Icon } from '../../atoms/Icon/Icon'
import { TextLink } from '../../atoms/TextLink/TextLink'
import { RegisterForm, type RegisterValues } from '../../organisms/RegisterForm/RegisterForm'
import { SocialLogin, type SocialProvider } from '../../organisms/SocialLogin/SocialLogin'
import { AuthTemplate } from '../../templates/AuthTemplate/AuthTemplate'

const providers: SocialProvider[] = [
  { id: 'github', name: 'GitHub', iconSrc: '/github.svg' },
  { id: 'google', name: 'Google', iconSrc: '/google.svg' },
]

type RegisterPageProps = {
  onSocialLogin?: (providerId: string) => void
}

export function RegisterPage({ onSocialLogin = () => {} }: RegisterPageProps) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string>()
  const [userName, setUserName] = useState<string>()

  async function handleRegister(values: RegisterValues) {
    setSubmitting(true)
    setError(undefined)
    try {
      await createUser(values)
      const user = await signIn(values.email, values.password)
      setUserName(user.name)
    } catch (failure) {
      setError(
        errorMessage(failure, {
          400: 'Revisa los datos ingresados.',
          409: 'Ese correo ya está registrado.',
        }),
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthTemplate
      banner={{
        src: '/banner-registro.png',
        alt: 'Desarrolladora sonriente trabajando en su laptop rodeada de pantallas con código',
        width: 463,
        height: 600,
      }}
      title="Crear cuenta"
      subtitle="¡Únete a CodeConnect! Completa tus datos."
      density="compact"
    >
      <RegisterForm onSubmit={handleRegister} submitting={submitting} error={error} />

      {/* Always mounted, so screen readers announce the text when it appears. */}
      <p role="status" className="text-body-sm text-accent empty:sr-only">
        {userName && `Cuenta creada. ¡Hola, ${userName}!`}
      </p>

      <SocialLogin
        compact
        label="o regístrate con otras cuentas"
        providers={providers}
        onSelect={onSocialLogin}
      />

      <p className="flex flex-col items-center gap-1 text-body-sm text-muted">
        ¿Ya tienes cuenta?
        <TextLink href="/" variant="accent">
          ¡Inicia sesión!
          <Icon name="log-in" size={16} />
        </TextLink>
      </p>
    </AuthTemplate>
  )
}
