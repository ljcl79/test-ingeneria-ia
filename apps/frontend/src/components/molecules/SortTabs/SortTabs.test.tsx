import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SortTabs } from './SortTabs'

describe('SortTabs', () => {
  it('marks the current order and changes it', async () => {
    const onChange = vi.fn()
    render(<SortTabs value="recent" onChange={onChange} />)

    expect(screen.getByRole('button', { name: 'Recientes', pressed: true })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Populares', pressed: false }))
    expect(onChange).toHaveBeenCalledWith('popular')
  })
})
