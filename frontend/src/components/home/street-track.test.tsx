import { render, screen } from '@testing-library/react'
import Link from 'next/link'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { StreetTrack } from './street-track'

/** Says whether the screen is wide and tall enough, and allows movement, to pin the block. */
function screenPins(pins: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: pins && query.includes('min-width: 1024px') && query.includes('prefers-reduced-motion: no-preference'),
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
}

const show = () =>
  render(
    <StreetTrack title="La calle manda">
      <li>
        <Link href="/producto/uno">Uno</Link>
      </li>
    </StreetTrack>,
  )

const section = () => screen.getByRole('region', { name: 'La calle manda' })

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('StreetTrack', () => {
  test('is swiped sideways on phones, short screens and with less motion', () => {
    screenPins(false)
    show()

    expect(section()).toHaveAttribute('data-pinned', 'false')
    expect(screen.getByRole('list')).toHaveClass('overflow-x-auto', 'snap-x')
  })

  test('moves with the scroll on wide screens, without hiding any product from the keyboard', () => {
    screenPins(true)
    show()

    expect(section()).toHaveAttribute('data-pinned', 'true')
    expect(screen.getByRole('list')).not.toHaveClass('overflow-x-auto')
    expect(screen.getByRole('link', { name: 'Uno' })).toBeInTheDocument()
  })
})
