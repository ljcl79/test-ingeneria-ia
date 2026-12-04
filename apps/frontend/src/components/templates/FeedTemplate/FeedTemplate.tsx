import { useEffect, type ReactNode } from 'react'

type FeedTemplateProps = {
  nav: ReactNode
  children: ReactNode
}

/** Navigation beside the content on large screens, around it on small ones. */
export function FeedTemplate({ nav, children }: FeedTemplateProps) {
  useEffect(() => {
    document.title = 'Feed | Code Connect'
  }, [])

  return (
    <div className="mx-auto grid min-h-svh w-full max-w-6xl content-start gap-4 px-4 pt-4 pb-24 lg:grid-cols-12 lg:items-start lg:gap-8 lg:px-6 lg:py-8">
      <div className="lg:col-span-2">{nav}</div>
      <main className="flex min-w-0 flex-col gap-6 lg:col-span-10">
        <h1 className="sr-only">Feed</h1>
        {children}
      </main>
    </div>
  )
}
