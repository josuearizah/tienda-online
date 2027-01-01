import { act, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { LitPhrase } from './lit-phrase'

let moving = true
let top = 0

beforeEach(() => {
  moving = true
  vi.stubGlobal('matchMedia', () => ({ matches: moving }))
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(() => ({ top }) as DOMRect)
  // A page much taller than the screen, so the scroll is never at its end.
  vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(100_000)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const show = () => render(<LitPhrase text="uno dos tres" accent="cuatro" />)
const dimmed = (container: HTMLElement) => [...container.querySelectorAll('[data-dim]')].map((word) => word.textContent)
const scrollTo = (phraseTop: number) => {
  top = phraseTop
  act(() => {
    window.dispatchEvent(new Event('scroll'))
  })
}

describe('LitPhrase', () => {
  test('reads as one sentence', () => {
    top = 0
    const { container } = show()

    expect(container.querySelector('p')).toHaveTextContent('uno dos tres cuatro')
  })

  test('its words light up as the page moves down, and go out going back up', () => {
    top = window.innerHeight
    const { container } = show()
    expect(dimmed(container)).toEqual(['uno', 'dos', 'tres', 'cuatro'])

    // Half of the way: the first half is lit.
    scrollTo(window.innerHeight * 0.6)
    expect(dimmed(container)).toEqual(['tres', 'cuatro'])

    scrollTo(0)
    expect(dimmed(container)).toEqual([])

    scrollTo(window.innerHeight)
    expect(dimmed(container)).toHaveLength(4)
  })

  test('is fully lit at the end of the page, even when the phrase does not get high enough', () => {
    vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(window.innerHeight)
    top = window.innerHeight * 0.8

    const { container } = show()

    expect(dimmed(container)).toEqual([])
  })

  test('with reduced motion every word is lit', () => {
    moving = false
    top = window.innerHeight

    const { container } = show()

    expect(dimmed(container)).toEqual([])
  })
})
