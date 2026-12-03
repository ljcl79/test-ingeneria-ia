import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from './Button'

describe('Button', () => {
  it('shows its text and reacts to clicks', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Iniciar sesión</Button>)

    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    expect(onClick).toHaveBeenCalledOnce()
  })

  it('does not submit forms unless asked to', () => {
    render(<Button>Acción</Button>)
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button')
  })

  it('cannot be clicked while disabled', async () => {
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Enviar
      </Button>,
    )

    await userEvent.click(screen.getByRole('button'))

    expect(onClick).not.toHaveBeenCalled()
  })
})
