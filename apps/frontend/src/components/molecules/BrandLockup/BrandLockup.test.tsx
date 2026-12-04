import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BrandLockup } from './BrandLockup'

describe('BrandLockup', () => {
  it('is announced as the CodeConnect brand', () => {
    render(<BrandLockup />)
    expect(screen.getByRole('img', { name: 'CodeConnect' })).toBeInTheDocument()
  })
})
