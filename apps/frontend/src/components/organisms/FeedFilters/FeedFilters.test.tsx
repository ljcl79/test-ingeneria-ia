import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FeedFilters } from './FeedFilters'

describe('FeedFilters', () => {
  it('searches, toggles tags and clears everything', async () => {
    const handlers = { onQueryChange: vi.fn(), onToggleTag: vi.fn(), onClear: vi.fn() }
    render(<FeedFilters query="" tags={['CSS', 'React']} selected={['CSS']} {...handlers} />)

    await userEvent.type(screen.getByRole('searchbox'), 'a')
    await userEvent.click(screen.getByRole('button', { name: 'React', pressed: false }))
    await userEvent.click(screen.getByRole('button', { name: 'Limpiar todo' }))

    expect(screen.getByRole('button', { name: 'CSS', pressed: true })).toBeInTheDocument()
    expect(handlers.onQueryChange).toHaveBeenCalledWith('a')
    expect(handlers.onToggleTag).toHaveBeenCalledWith('React')
    expect(handlers.onClear).toHaveBeenCalledOnce()
  })
})
