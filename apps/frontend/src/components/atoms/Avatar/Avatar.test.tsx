import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Avatar } from './Avatar'

describe('Avatar', () => {
  it('shows the initial, hidden from assistive technology', () => {
    render(<Avatar name="sofia" />)
    expect(screen.getByText('S')).toHaveAttribute('aria-hidden', 'true')
  })
})
