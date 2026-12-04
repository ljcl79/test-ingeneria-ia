import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SearchField } from './SearchField'

describe('SearchField', () => {
  it('is a labelled search box that reports what is typed', async () => {
    const onChange = vi.fn()
    render(<SearchField value="" onChange={onChange} />)

    await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar publicaciones' }), 'a')
    expect(onChange).toHaveBeenCalledWith('a')
  })
})
