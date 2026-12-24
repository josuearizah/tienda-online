'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { SearchForm } from '@/components/catalog/search-form'
import { CategoriesMenu } from '@/components/navigation/categories-menu'
import { MobileMenu } from '@/components/navigation/mobile-menu'
import { BRAND_NAME, BRAND_WORDMARK } from '@/lib/copy'

const SECTIONS = [
  { href: '/hombre', label: 'Hombre' },
  { href: '/mujer', label: 'Mujer' },
]

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-4'

/**
 * The header gets smaller past the first value and grows back before the second. Shrinking moves
 * the page a little, so a single value would make it flicker.
 */
const SHRINK_AT = 80
const GROW_AT = 20

function useCompact() {
  const [compact, setCompact] = useState(false)

  useEffect(() => {
    const update = () => {
      if (window.scrollY > SHRINK_AT) setCompact(true)
      else if (window.scrollY < GROW_AT) setCompact(false)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return compact
}

/**
 * Store header (DESIGN.md, «Pantallas»); layout.tsx keeps it on top with the demo notice. On phones
 * and tablets the name sits between the menu and the search; on wide screens the sections and
 * «Categorías» take the place of the menu.
 */
export function SiteHeader() {
  const compact = useCompact()

  return (
    <header
      data-compact={compact}
      className={`relative grid grid-cols-[2.75rem_1fr_2.75rem] items-center justify-items-center gap-x-2 border-b-[3px] border-brand bg-black px-4 motion-safe:transition-[padding] motion-safe:duration-300 lg:grid-cols-[1fr_auto_1fr] lg:px-10 ${compact ? 'py-0.5' : 'py-3'}`}
    >
      <Link
        href="/"
        aria-label={BRAND_NAME}
        // Fixed heights: layout.tsx gives back exactly what these and the padding lose.
        className={`col-start-2 row-start-1 flex items-center font-display leading-none whitespace-nowrap motion-safe:transition-[font-size,height] motion-safe:duration-300 ${compact ? 'h-11 text-2xl lg:text-4xl' : 'h-[51px] text-[34px] lg:h-[78px] lg:text-[52px]'} ${FOCUS}`}
      >
        {BRAND_WORDMARK}
      </Link>
      <MobileMenu />
      <nav
        aria-label="Secciones"
        className="hidden items-center gap-6 text-[13px] font-extrabold uppercase lg:col-start-1 lg:row-start-1 lg:flex lg:justify-self-start"
      >
        {SECTIONS.map(({ href, label }) => (
          <Link key={href} href={href} className={`py-1 active:text-accent-red ${FOCUS}`}>
            {label}
          </Link>
        ))}
        <CategoriesMenu />
      </nav>
      <SearchForm />
    </header>
  )
}
