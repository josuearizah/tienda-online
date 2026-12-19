import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { DemoBanner } from './demo-banner'

describe('DemoBanner', () => {
  test('shows the exact demo notice text', () => {
    render(<DemoBanner />)

    expect(
      screen.getByText('Tienda de demostración: no se hacen envíos ni cobros reales.'),
    ).toBeInTheDocument()
  })

  test('is a labelled landmark so screen readers announce it', () => {
    render(<DemoBanner />)

    expect(
      screen.getByRole('complementary', { name: 'Aviso de tienda de demostración' }),
    ).toBeInTheDocument()
  })

  test('cannot be closed: it has no button', () => {
    render(<DemoBanner />)

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
