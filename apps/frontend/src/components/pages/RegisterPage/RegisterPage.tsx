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
  // The backend has no auth endpoints yet; these hooks are where the requests will go.
  onRegister?: (values: RegisterValues) => void
  onSocialLogin?: (providerId: string) => void
}

export function RegisterPage({
  onRegister = () => {},
  onSocialLogin = () => {},
}: RegisterPageProps) {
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
      <RegisterForm onSubmit={onRegister} />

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
