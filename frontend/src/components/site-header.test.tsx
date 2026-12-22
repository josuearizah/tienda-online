import { render, screen, within } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { SiteHeader } from './site-header'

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
})
