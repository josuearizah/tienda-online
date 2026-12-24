import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { Hero } from './hero'

const photos = (container: HTMLElement) => [...container.querySelectorAll('img')]

describe('Hero', () => {
  test('has the headline and the access to both sections', () => {
    render(<Hero />)

    expect(screen.getByRole('heading', { level: 1, name: 'Lo más nuevo, parce' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Hombre' })).toHaveAttribute('href', '/hombre')
    expect(screen.getByRole('link', { name: 'Mujer' })).toHaveAttribute('href', '/mujer')
  })

  test('shows one photo on phones and three from tablets up, the first one asked for first', () => {
    const { container } = render(<Hero />)
    const [first, second, third] = photos(container)

    expect(first.getAttribute('src')).toContain('portada-mujer.webp')
    expect(first).toHaveAttribute('fetchpriority', 'high')
    expect(second.getAttribute('src')).toContain('portada-hombre.webp')
    expect(third.getAttribute('src')).toContain('portada-pareja.webp')
    expect(second.parentElement).toHaveClass('hidden', 'md:block')
    expect(third.parentElement).toHaveClass('hidden', 'md:block')
  })

  test('puts a marker with a description where a photo does not load', () => {
    const { container } = render(<Hero />)

    fireEvent.error(photos(container)[0])

    expect(screen.getByRole('img', { name: 'No se pudo cargar la foto de portada' })).toBeInTheDocument()
    expect(photos(container)).toHaveLength(2)
  })
})
