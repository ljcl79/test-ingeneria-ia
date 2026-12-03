import { Divider } from '../../atoms/Divider/Divider'
import { SocialButton } from '../../molecules/SocialButton/SocialButton'

export type SocialProvider = {
  id: string
  name: string
  iconSrc: string
}

type SocialLoginProps = {
  label: string
  providers: SocialProvider[]
  onSelect: (providerId: string) => void
}

export function SocialLogin({ label, providers, onSelect }: SocialLoginProps) {
  return (
    <section aria-label={label} className="flex flex-col gap-6">
      <Divider label={label} />
      <ul className="flex justify-center gap-8">
        {providers.map((provider) => (
          <li key={provider.id}>
            <SocialButton
              name={provider.name}
              iconSrc={provider.iconSrc}
              onClick={() => onSelect(provider.id)}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}
