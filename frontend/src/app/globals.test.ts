import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(resolve(process.cwd(), 'src/app/globals.css'), 'utf8')

/** The palette of DESIGN.md, «Colores». */
describe('store palette', () => {
  it.each([
    ['--background', '#000000'],
    ['--surface', '#0e0e0e'],
    ['--foreground', '#ffffff'],
    ['--muted-foreground', '#a8a8a8'],
    ['--dim', '#767676'],
    ['--border', '#262626'],
    ['--input', '#8a8a8a'],
    ['--accent-red', '#ff2b3a'],
    ['--action-red', '#d7141f'],
    ['--brand', '#2440c4'],
    ['--brand-bright', '#3552d8'],
    ['--night', '#05081c'],
  ])('%s is %s', (name, value) => {
    expect(css).toContain(`${name}: ${value};`)
  })

  it('offers the new colors as utility classes', () => {
    for (const name of ['surface', 'dim', 'night']) {
      expect(css).toContain(`--color-${name}: var(--${name});`)
    }
  })

  it('leaves room under the fixed header for what receives the focus', () => {
    expect(css).toMatch(/html\s*\{[^}]*scroll-padding-top: 9rem;/)
  })

  it('draws the same visible focus everywhere', () => {
    expect(css).toMatch(/:focus-visible\s*\{\s*outline: 2px solid var\(--ring\);/)
  })
})
