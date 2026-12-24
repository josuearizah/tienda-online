import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { SiteHeader } from './site-header'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }))

describe('SiteHeader', () => {
  test('shows the brand name as a link to the home page', () => {
    render(<SiteHeader />)

    expect(screen.getByRole('link', { name: 'RG4L Urban' })).toHaveAttribute('href', '/')
  })

  test('gives access to the Hombre and Mujer sections', () => {
    render(<SiteHeader />)

    const sections = within(screen.getByRole('navigation', { name: 'Secciones' }))
    expect(sections.getByRole('link', { name: 'Hombre' })).toHaveAttribute('href', '/hombre')
    expect(sections.getByRole('link', { name: 'Mujer' })).toHaveAttribute('href', '/mujer')
  })

  test('gets smaller after scrolling down and grows back at the top', () => {
    render(<SiteHeader />)
    const header = screen.getByRole('banner')
    const scrollTo = (y: number) => {
      Object.defineProperty(window, 'scrollY', { value: y, configurable: true })
      fireEvent.scroll(window)
    }
    expect(header).toHaveAttribute('data-compact', 'false')

    scrollTo(200)
    expect(header).toHaveAttribute('data-compact', 'true')

    // In between it keeps its size, so shrinking cannot make it flicker.
    scrollTo(50)
    expect(header).toHaveAttribute('data-compact', 'true')

    scrollTo(0)
    expect(header).toHaveAttribute('data-compact', 'false')
  })

  test('draws the search as an icon that keeps its name, in a 44 px area', () => {
    render(<SiteHeader />)

    const search = screen.getByRole('button', { name: 'Buscar' })
    expect(search.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(search).toHaveClass('size-11')
  })

  test('offers the search on every page', () => {
    render(<SiteHeader />)

    expect(screen.getByRole('button', { name: 'Buscar' })).toBeInTheDocument()
  })
})
