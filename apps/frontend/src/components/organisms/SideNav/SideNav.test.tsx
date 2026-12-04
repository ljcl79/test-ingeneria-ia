import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SideNav } from './SideNav'

describe('SideNav', () => {
  it('lets a signed-in user leave', async () => {
    const onSignOut = vi.fn()
    render(<SideNav signedIn onSignOut={onSignOut} />)

    await userEvent.click(screen.getByRole('button', { name: 'Salir' }))
    expect(onSignOut).toHaveBeenCalledOnce()
    expect(screen.queryByRole('link', { name: 'Iniciar sesión' })).not.toBeInTheDocument()
  })

  it('offers anonymous visitors to sign in', () => {
    render(<SideNav signedIn={false} onSignOut={() => {}} />)

    expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toHaveAttribute('href', '/login')
    expect(screen.queryByRole('button', { name: 'Salir' })).not.toBeInTheDocument()
  })

  it('marks the feed as current and the unfinished sections as unavailable', () => {
    render(<SideNav signedIn onSignOut={() => {}} />)

    expect(screen.getByRole('link', { name: 'Feed' })).toHaveAttribute('aria-current', 'page')
    for (const name of ['Publicar', 'Perfil', 'Sobre nosotros']) {
      expect(screen.getByRole('button', { name })).toBeDisabled()
    }
  })
})
