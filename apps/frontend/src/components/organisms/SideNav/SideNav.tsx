import { Button } from '../../atoms/Button/Button'
import { Icon, type IconName } from '../../atoms/Icon/Icon'
import { BrandLockup } from '../../molecules/BrandLockup/BrandLockup'

type SideNavProps = {
  signedIn: boolean
  onSignOut: () => void
}

const item =
  'flex w-full flex-col items-center gap-1 rounded py-1 text-center text-label focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

function Content({ icon, children }: { icon: IconName; children: React.ReactNode }) {
  return (
    <>
      <Icon name={icon} size={22} />
      <span>{children}</span>
    </>
  )
}

/** Sidebar on large screens; header plus bottom bar on small ones. */
export function SideNav({ signedIn, onSignOut }: SideNavProps) {
  return (
    <header className="flex items-center justify-between gap-4 lg:flex-col lg:gap-8 lg:rounded-panel lg:border lg:border-field-border lg:bg-surface lg:p-6">
      <BrandLockup plain />
      {/* Publishing and the other sections do not exist yet. */}
      <Button variant="outline" size="sm" disabled className="lg:w-full">
        Publicar
      </Button>
      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-10 border-t border-field-border bg-surface py-1 lg:static lg:w-full lg:border-0 lg:py-0"
      >
        <ul className="flex lg:flex-col lg:gap-6">
          <li className="flex-1">
            <a href="/" aria-current="page" className={`${item} text-ink`}>
              <Content icon="feed">Feed</Content>
            </a>
          </li>
          <li className="flex-1">
            <button type="button" disabled className={`${item} text-muted`}>
              <Content icon="user">Perfil</Content>
            </button>
          </li>
          <li className="flex-1">
            <button type="button" disabled aria-label="Sobre nosotros" className={`${item} text-muted`}>
              <Content icon="info">
                <span className="max-lg:hidden">Sobre </span>
                <span className="max-lg:capitalize">nosotros</span>
              </Content>
            </button>
          </li>
          <li className="flex-1">
            {signedIn ? (
              <button type="button" onClick={onSignOut} className={`${item} text-muted hover:text-ink`}>
                <Content icon="log-out">Salir</Content>
              </button>
            ) : (
              <a href="/login" className={`${item} text-muted hover:text-ink`}>
                <Content icon="log-in">Iniciar sesión</Content>
              </a>
            )}
          </li>
        </ul>
      </nav>
    </header>
  )
}
