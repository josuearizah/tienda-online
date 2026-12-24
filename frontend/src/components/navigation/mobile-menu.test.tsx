import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { MobileMenu } from './mobile-menu'

function open() {
  render(<MobileMenu />)
  fireEvent.click(screen.getByRole('button', { name: 'Menú' }))
  return within(screen.getByRole('dialog', { name: 'Menú' }))
}

describe('MobileMenu', () => {
  test('is a 44 px icon button, hidden on wide screens', () => {
    render(<MobileMenu />)

    const button = screen.getByRole('button', { name: 'Menú' })
    expect(button).toHaveClass('size-11', 'lg:hidden')
    expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  test('opens with the sections and the four categories', () => {
    const menu = open()

    expect(menu.getByRole('link', { name: 'Hombre' })).toHaveAttribute('href', '/hombre')
    expect(menu.getByRole('link', { name: 'Mujer' })).toHaveAttribute('href', '/mujer')
    expect(menu.getByRole('link', { name: 'Accesorios' })).toHaveAttribute('href', '/buscar?categoria=accesorios')
    expect(menu.getAllByRole('link')).toHaveLength(6)
  })

  test('keeps the demo notice in sight, since it covers the one of the page', () => {
    const menu = open()

    expect(menu.getByText('Tienda de demostración: no se hacen envíos ni cobros reales.')).toBeInTheDocument()
  })

  test('closes with its button', () => {
    const menu = open()

    fireEvent.click(menu.getByRole('button', { name: 'Cerrar' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  test('closes when a link is chosen', () => {
    const menu = open()

    fireEvent.click(menu.getByRole('link', { name: 'Accesorios' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  test('closes when the visitor goes back', () => {
    open()

    fireEvent.popState(window)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
