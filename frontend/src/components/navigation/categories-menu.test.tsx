import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { CategoriesMenu } from './categories-menu'

const button = () => screen.getByRole('button', { name: 'Categorías' })
const panel = () => screen.queryByRole('navigation', { name: 'Categorías' })

function open() {
  render(<CategoriesMenu />)
  fireEvent.click(button())
  return within(panel()!)
}

describe('CategoriesMenu', () => {
  test('starts closed', () => {
    render(<CategoriesMenu />)

    expect(button()).toHaveAttribute('aria-expanded', 'false')
    expect(panel()).not.toBeInTheDocument()
  })

  test('opens a panel with the four categories and their photos', () => {
    const list = open()

    expect(button()).toHaveAttribute('aria-expanded', 'true')
    expect(button()).toHaveAttribute('aria-controls', panel()!.id)
    expect(list.getAllByRole('link')).toHaveLength(4)
    expect(list.getByRole('link', { name: 'Buzos y chaquetas' })).toHaveAttribute(
      'href',
      '/buscar?categoria=buzos-y-chaquetas',
    )
    // The name of the link is enough: the photos are decoration.
    expect(panel()!.querySelectorAll('img[alt=""]')).toHaveLength(4)
  })

  test('closes with Escape and gives the focus back to its button', () => {
    const list = open()
    list.getByRole('link', { name: 'Accesorios' }).focus()

    fireEvent.keyDown(document.activeElement!, { key: 'Escape' })

    expect(panel()).not.toBeInTheDocument()
    expect(button()).toHaveFocus()
  })

  test.each([
    ['a link is chosen', () => fireEvent.click(screen.getByRole('link', { name: 'Accesorios' }))],
    ['the visitor presses outside', () => fireEvent.pointerDown(document.body)],
    ['the visitor goes back', () => fireEvent.popState(window)],
    ['its button is pressed again', () => fireEvent.click(button())],
  ])('closes when %s', (_case, act) => {
    open()

    act()

    expect(panel()).not.toBeInTheDocument()
  })

  test('closes when the focus moves on, so it never covers what has it', () => {
    render(
      <>
        <CategoriesMenu />
        <a href="/estado">Estado</a>
      </>,
    )
    fireEvent.click(button())

    fireEvent.focusOut(screen.getByRole('link', { name: 'Accesorios' }), {
      relatedTarget: screen.getByRole('link', { name: 'Estado' }),
    })

    expect(panel()).not.toBeInTheDocument()
  })
})
