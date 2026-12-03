import { Icon } from '../../atoms/Icon/Icon'
import { TextLink } from '../../atoms/TextLink/TextLink'
import { LoginForm, type LoginValues } from '../../organisms/LoginForm/LoginForm'
import { SocialLogin, type SocialProvider } from '../../organisms/SocialLogin/SocialLogin'
import { AuthTemplate } from '../../templates/AuthTemplate/AuthTemplate'

const providers: SocialProvider[] = [
  { id: 'github', name: 'GitHub', iconSrc: '/github.png' },
  { id: 'google', name: 'Google', iconSrc: '/gmail.png' },
]

type LoginPageProps = {
  // The backend has no auth endpoints yet; these hooks are where the requests will go.
  onLogin?: (values: LoginValues) => void
  onSocialLogin?: (providerId: string) => void
}

export function LoginPage({ onLogin = () => {}, onSocialLogin = () => {} }: LoginPageProps) {
  return (
    <AuthTemplate
      banner={{
        src: '/banner-login.png',
        alt: 'Mujer sonriente programando en su laptop en una oficina',
      }}
      title="Iniciar sesión"
      subtitle="¡Bienvenido! Inicia sesión en tu cuenta."
    >
      <LoginForm onSubmit={onLogin} forgotPasswordHref="/recuperar-contrasena" />

      <SocialLogin
        label="o continúa con otras cuentas"
        providers={providers}
        onSelect={onSocialLogin}
      />

      <p className="flex flex-col items-center gap-1 text-muted">
        ¿Aún no tienes cuenta?
        <TextLink href="/registro" variant="accent">
          ¡Crea tu cuenta!
          <Icon name="clipboard-add" size={18} />
        </TextLink>
      </p>
    </AuthTemplate>
  )
}
