import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { SiteFooter } from './site-footer'

const footer = () => within(screen.getByRole('contentinfo'))

/** The links under one of the column titles. */
const column = (title: string) =>
  within(footer().getByRole('heading', { name: title }).parentElement!)

describe('SiteFooter', () => {
  test('has the four approved columns', () => {
    render(<SiteFooter />)

    expect(footer().getAllByRole('heading').map((heading) => heading.textContent)).toEqual([
      'Tienda',
      'Categorías',
      'Información',
      'Demostración',
    ])
  })

  test('leads to the sections, the categories and the status of the store', () => {
    render(<SiteFooter />)

    expect(column('Tienda').getByRole('link', { name: 'Hombre' })).toHaveAttribute('href', '/hombre')
    expect(column('Tienda').getByRole('link', { name: 'Mujer' })).toHaveAttribute('href', '/mujer')
    expect(column('Categorías').getAllByRole('link')).toHaveLength(4)
    expect(column('Categorías').getByRole('link', { name: 'Accesorios' })).toHaveAttribute(
      'href',
      '/buscar?categoria=accesorios',
    )
    expect(column('Información').getByRole('link', { name: 'Estado de la tienda' })).toHaveAttribute(
      'href',
      '/estado',
    )
  })

  test('says it is a demonstration and whose the photos are', () => {
    render(<SiteFooter />)

    expect(column('Demostración').getByText('Tienda de demostración: no se hacen envíos ni cobros reales.')).toBeInTheDocument()
    expect(column('Demostración').getByRole('link', { name: 'Fotos: Unsplash' })).toHaveAttribute(
      'href',
      'https://unsplash.com/license',
    )
  })

  test('takes the focus to the start of the content too, so Tab goes on from there', () => {
    vi.stubGlobal('scrollTo', vi.fn())
    render(
      <>
        <div id="contenido" tabIndex={-1} />
        <SiteFooter />
      </>,
    )

    fireEvent.click(footer().getByRole('button', { name: 'Volver arriba' }))

    expect(document.getElementById('contenido')).toHaveFocus()
    vi.unstubAllGlobals()
  })

  test('shows the name in large and goes back to the top', () => {
    const scrollTo = vi.fn()
    vi.stubGlobal('scrollTo', scrollTo)
    render(<SiteFooter />)
    expect(footer().getByText('Rg4l Urban')).toBeInTheDocument()

    fireEvent.click(footer().getByRole('button', { name: 'Volver arriba' }))

    expect(scrollTo).toHaveBeenCalledWith({ top: 0 })
    vi.unstubAllGlobals()
  })
})
