import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import StatusPage, { metadata } from './page'

describe('status page (/estado)', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(Response.json({ status: 'UP' }))))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  test('shows the system status indicator of spec 001 with its button', async () => {
    render(<StatusPage />)

    expect(screen.getByRole('heading', { level: 1, name: 'Estado de la tienda' })).toBeInTheDocument()
    expect(await screen.findByText('Todo funciona')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Volver a comprobar' })).toBeInTheDocument()
  })

  test('has its own page title', () => {
    expect(metadata.title).toBe('Estado de la tienda — RG4L Urban')
  })
})
