import { useEffect, type ReactNode } from 'react'
import { Heading } from '../../atoms/Heading/Heading'
import { BrandLockup } from '../../molecules/BrandLockup/BrandLockup'

type AuthTemplateProps = {
  banner: { src: string; alt: string; width: number; height: number }
  title: string
  subtitle: string
  /** `compact` tightens the vertical rhythm for longer forms such as sign-up. */
  density?: 'regular' | 'compact'
  children: ReactNode
}

/**
 * Shared layout for the authentication pages (login, sign-up):
 * banner with the brand on the left (on top on mobile), heading and page content on the right.
 */
export function AuthTemplate({
  banner,
  title,
  subtitle,
  density = 'regular',
  children,
}: AuthTemplateProps) {
  const compact = density === 'compact'

  useEffect(() => {
    document.title = `${title} | Code Connect`
  }, [title])

  return (
    <div className="relative isolate flex min-h-svh items-center justify-center overflow-hidden p-4 md:px-8 md:py-10">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 hidden md:block">
        <img
          src="/watermark-top.svg"
          alt=""
          width={320}
          height={320}
          className="absolute -top-24 -left-16"
        />
        <img
          src="/watermark-bottom.svg"
          alt=""
          width={384}
          height={384}
          className="absolute -right-12 -bottom-24"
        />
      </div>

      <main className="grid w-full max-w-5xl gap-6 rounded-card border border-field-border bg-surface p-6 md:grid-cols-2 md:gap-8 md:p-8">
        <div className="relative isolate flex h-48 items-end justify-center overflow-hidden rounded-panel bg-panel md:h-auto md:min-h-130">
          <img
            src={banner.src}
            alt={banner.alt}
            width={banner.width}
            height={banner.height}
            className="absolute inset-0 -z-10 size-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-linear-to-t from-night/95 via-night/30 to-night/0"
          />
          <BrandLockup className="m-4 md:m-8" />
        </div>

        <div
          className={`flex flex-col justify-center md:px-4 ${compact ? 'gap-6 md:py-2' : 'gap-8 md:py-4'}`}
        >
          <header className="flex flex-col gap-1 sm:gap-2">
            <Heading>{title}</Heading>
            <p className="text-body-sm text-muted sm:text-body">{subtitle}</p>
          </header>
          {children}
        </div>
      </main>
    </div>
  )
}
