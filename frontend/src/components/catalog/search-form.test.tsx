import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useRouter } from 'next/navigation'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { SearchForm } from './search-form'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

const push = vi.fn()

/** jsdom has no screen width: says whether the store is being seen on a wide screen. */
function screenIsWide(wide: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: wide && query === '(min-width: 1024px)' }))
}

beforeEach(() => {
  push.mockReset()
  vi.mocked(useRouter).mockReturnValue({ push } as unknown as ReturnType<typeof useRouter>)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

// The full-screen search hides the rest of the page from screen readers, its button included.
const button = () => screen.getByRole('button', { name: 'Buscar', hidden: true })
const field = () => screen.getByRole('searchbox', { name: 'Buscar en la tienda' })

function send(text: string) {
  fireEvent.click(button())
  fireEvent.change(field(), { target: { value: text } })
  fireEvent.submit(screen.getByRole('search'))
}

describe.each([
  ['a phone or tablet', false],
  ['a wide screen', true],
])('SearchForm on %s', (_screen, wide) => {
  beforeEach(() => screenIsWide(wide))

  test('shows only its button until it is pressed, then focuses the field', () => {
    render(<SearchForm />)
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
    expect(button()).toHaveAttribute('aria-expanded', 'false')

    fireEvent.click(button())

    expect(button()).toHaveAttribute('aria-expanded', 'true')
    expect(field()).toHaveFocus()
    expect(field()).toHaveAttribute('maxLength', '100')
  })

  test.each([
    ['pantalon', '/buscar?q=pantalon'],
    ['  pantalón cargo ', '/buscar?q=pantal%C3%B3n+cargo'],
    ['<script>&#?', '/buscar?q=%3Cscript%3E%26%23%3F'],
    ['', '/buscar'],
    ['   ', '/buscar'],
  ])('sends %j to %s and closes', (text, address) => {
    render(<SearchForm />)

    send(text)

    expect(push).toHaveBeenCalledExactlyOnceWith(address)
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
  })

  test('closes with Escape, returning the focus to the button', async () => {
    render(<SearchForm />)
    fireEvent.click(button())

    fireEvent.keyDown(field(), { key: 'Escape' })

    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
    // The dialog gives it back right after closing.
    await waitFor(() => expect(button()).toHaveFocus())
    expect(push).not.toHaveBeenCalled()
  })

  test('closes when the visitor goes back', () => {
    render(<SearchForm />)
    fireEvent.click(button())

    fireEvent.popState(window)

    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
  })

  test('can also be sent with a button, for touch screens', () => {
    render(<SearchForm />)
    fireEvent.click(button())
    fireEvent.change(field(), { target: { value: 'gorra' } })

    fireEvent.click(screen.getByRole('button', { name: 'Enviar búsqueda' }))

    expect(push).toHaveBeenCalledExactlyOnceWith('/buscar?q=gorra')
  })
})

describe('SearchForm, full screen on phones and tablets', () => {
  test('is a dialog with its own close button', async () => {
    screenIsWide(false)
    render(<SearchForm />)
    fireEvent.click(button())

    expect(screen.getByRole('dialog', { name: 'Buscar' })).toContainElement(field())
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await waitFor(() => expect(button()).toHaveFocus())
  })
})

describe('SearchForm, panel on wide screens', () => {
  beforeEach(() => screenIsWide(true))

  test('is not a dialog and closes when its button is pressed again', () => {
    render(<SearchForm />)
    fireEvent.click(button())
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    fireEvent.click(button())

    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
  })

  test.each([
    ['the visitor presses outside', () => fireEvent.pointerDown(document.body)],
    [
      'the focus moves elsewhere',
      () => fireEvent.focusOut(screen.getByRole('searchbox'), { relatedTarget: screen.getByRole('link', { name: 'Estado' }) }),
    ],
  ])('closes when %s', (_case, act) => {
    render(
      <>
        <SearchForm />
        <a href="/estado">Estado</a>
      </>,
    )
    fireEvent.click(button())

    act()

    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
  })
})
