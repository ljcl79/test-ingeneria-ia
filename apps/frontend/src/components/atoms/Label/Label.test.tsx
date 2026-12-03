import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Label } from './Label'

describe('Label', () => {
  it('names the control it points to', () => {
    render(
      <>
        <Label htmlFor="email">Correo o usuario</Label>
        <input id="email" />
      </>,
    )
    expect(screen.getByLabelText('Correo o usuario')).toHaveAttribute('id', 'email')
  })
})
