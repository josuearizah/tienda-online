import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { Marquee } from './marquee'

const track = (container: HTMLElement) => container.querySelector('[data-marquee]')!

describe('Marquee', () => {
  test('repeats the words as decoration, so screen readers skip them', () => {
    const { container } = render(<Marquee />)

    expect(track(container)).toHaveAttribute('aria-hidden', 'true')
    expect(track(container).textContent?.match(/Ciudad/g)).toHaveLength(4)
  })

  test('stops and goes on with its button, which has an icon', () => {
    const { container } = render(<Marquee />)
    const pause = screen.getByRole('button', { name: 'Pausar' })
    expect(pause.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(track(container)).not.toHaveClass('[animation-play-state:paused]')

    fireEvent.click(pause)
    expect(track(container)).toHaveClass('[animation-play-state:paused]')

    fireEvent.click(screen.getByRole('button', { name: 'Reanudar' }))
    expect(track(container)).not.toHaveClass('[animation-play-state:paused]')
  })

  test('stops under the pointer, and stays still with less motion, without a button', () => {
    const { container } = render(<Marquee />)

    expect(track(container)).toHaveClass('hover:[animation-play-state:paused]', 'motion-reduce:animate-none')
    expect(screen.getByRole('button')).toHaveClass('motion-reduce:hidden')
  })
})
