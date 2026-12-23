import { fireEvent, render, screen } from '@testing-library/react'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { SearchForm } from './search-form'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

const push = vi.fn()

beforeEach(() => {
  push.mockReset()
  vi.mocked(useRouter).mockReturnValue({ push } as unknown as ReturnType<typeof useRouter>)
})

const button = () => screen.getByRole('button', { name: 'Buscar' })
const field = () => screen.getByRole('searchbox', { name: 'Buscar en la tienda' })

function send(text: string) {
  fireEvent.click(button())
  fireEvent.change(field(), { target: { value: text } })
  fireEvent.submit(screen.getByRole('search'))
}

describe('SearchForm', () => {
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

  test('closes with Escape, returning the focus to the button', () => {
    render(<SearchForm />)
    fireEvent.click(button())

    fireEvent.keyDown(field(), { key: 'Escape' })

    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
    expect(button()).toHaveFocus()
    expect(push).not.toHaveBeenCalled()
  })

  test('closes when its button is pressed again', () => {
    render(<SearchForm />)
    fireEvent.click(button())

    fireEvent.click(button())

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
