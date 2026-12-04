import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Tag } from './Tag'

describe('Tag', () => {
  it('says whether it is selected and toggles', async () => {
    const onToggle = vi.fn()
    render(<Tag label="React" selected onToggle={onToggle} />)

    const tag = screen.getByRole('button', { name: 'React', pressed: true })
    await userEvent.click(tag)
    expect(onToggle).toHaveBeenCalledOnce()
  })
})
