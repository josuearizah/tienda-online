import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { Reveal } from './reveal'

let enter: () => void
let moving = true
let top = 0

beforeEach(() => {
  moving = true
  top = window.innerHeight + 200
  vi.stubGlobal('matchMedia', () => ({ matches: moving }))
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        enter = () => callback([{ isIntersecting: true }])
      }
      observe() {}
      disconnect() {}
    },
  )
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(() => ({ top }) as DOMRect)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

/** Each test asks for its own id: what was shown once is remembered for the whole visit. */
function show(id: string, index = 0) {
  return render(
    <Reveal id={id} index={index}>
      prenda
    </Reveal>,
  )
}

const box = () => screen.getByText('prenda')

describe('Reveal', () => {
  test('what is below the screen waits and shows up when it gets in', () => {
    show('abajo', 5)

    expect(box()).toHaveAttribute('data-reveal', 'waiting')
    // One after another, four to a row.
    expect(box().style.getPropertyValue('--reveal-delay')).toBe('90ms')

    act(() => enter())

    expect(box()).toHaveAttribute('data-reveal', 'in')
  })

  test('what is already on the screen is left as it is', () => {
    top = 100
    show('arriba')

    expect(box()).not.toHaveAttribute('data-reveal')
  })

  test('with reduced motion nothing waits', () => {
    moving = false
    show('quieto')

    expect(box()).not.toHaveAttribute('data-reveal')
  })

  test('it happens only once, also when the visitor comes back', async () => {
    const first = show('una-vez')
    await act(async () => {})
    first.unmount()

    show('una-vez')

    expect(box()).not.toHaveAttribute('data-reveal')
  })

  test('renders the element asked for', () => {
    render(
      <ul>
        <Reveal as="li" id="fila">
          prenda
        </Reveal>
      </ul>,
    )

    expect(screen.getByRole('listitem')).toHaveTextContent('prenda')
  })
})
