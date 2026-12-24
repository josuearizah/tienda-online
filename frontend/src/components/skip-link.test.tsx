import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { CONTENT_ID, MainContent, SkipLink } from './skip-link'

describe('SkipLink', () => {
  test('leads to the content, hidden until it gets the focus', () => {
    render(<SkipLink />)

    const link = screen.getByRole('link', { name: 'Saltar al contenido' })
    expect(link).toHaveAttribute('href', `#${CONTENT_ID}`)
    expect(link).toHaveClass('sr-only', 'focus:not-sr-only', 'focus:bg-action-red')
  })

  test('has one destination that can receive the focus', () => {
    render(
      <MainContent>
        <p>Prendas</p>
      </MainContent>,
    )

    const content = screen.getByText('Prendas').parentElement!
    expect(content).toHaveAttribute('id', CONTENT_ID)
    content.focus()
    expect(content).toHaveFocus()
  })
})
