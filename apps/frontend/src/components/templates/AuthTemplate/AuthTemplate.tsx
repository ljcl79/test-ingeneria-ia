import type { ReactNode } from 'react'
import { Heading } from '../../atoms/Heading/Heading'

type AuthTemplateProps = {
  banner: { src: string; alt: string }
  title: string
  subtitle: string
  children: ReactNode
}

/**
 * Shared layout for the authentication pages (login, sign-up):
 * banner on the left, heading and page content on the right.
 */
export function AuthTemplate({ banner, title, subtitle, children }: AuthTemplateProps) {
  return (
    <div className="relative isolate flex min-h-svh items-center justify-center overflow-hidden px-4 py-10">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <span className="absolute -top-24 -left-16 h-56 w-44 rounded-full border-[36px] border-surface" />
        <span className="absolute top-0 left-24 h-52 w-36 rounded-full border-[36px] border-surface" />
        <span className="absolute right-24 -bottom-16 h-56 w-44 rounded-full border-[36px] border-surface" />
        <span className="absolute -right-16 -bottom-24 h-56 w-44 rounded-t-full border-[36px] border-b-0 border-surface" />
      </div>

      <main className="grid w-full max-w-5xl gap-12 rounded-3xl border border-field-border bg-surface p-6 sm:p-8 md:grid-cols-2">
        <img
          src={banner.src}
          alt={banner.alt}
          width={463}
          height={636}
          className="hidden h-full w-full rounded-2xl object-cover md:block"
        />

        <div className="flex flex-col justify-center gap-8 py-2">
          <header className="flex flex-col gap-2">
            <Heading>{title}</Heading>
            <p className="text-lg text-muted">{subtitle}</p>
          </header>
          {children}
        </div>
      </main>
    </div>
  )
}
