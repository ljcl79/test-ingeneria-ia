import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SocialButton } from './SocialButton'

describe('SocialButton', () => {
  it('is named after its provider and reacts to clicks', async () => {
    const onClick = vi.fn()
    render(<SocialButton name="GitHub" iconSrc="/github.png" onClick={onClick} />)

    await userEvent.click(screen.getByRole('button', { name: 'GitHub' }))

    expect(onClick).toHaveBeenCalledOnce()
  })
})
