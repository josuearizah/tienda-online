import Link from 'next/link'
import { SearchForm } from '@/components/catalog/search-form'
import { BRAND_NAME, BRAND_WORDMARK } from '@/lib/copy'

const SECTIONS = [
  { href: '/hombre', label: 'Hombre' },
  { href: '/mujer', label: 'Mujer' },
]

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-4'

/**
 * Store header (DESIGN.md, «Pantallas»). On phones the name is centered with the sections below
 * it and the search next to them; on wide screens the sections sit on the left of the name and the
 * search on the right.
 */
export function SiteHeader() {
  return (
    <header className="grid justify-items-center gap-2 border-b-[3px] border-brand bg-black px-4 py-3 md:grid-cols-[1fr_auto_1fr] md:items-center md:px-10">
      <Link href="/" aria-label={BRAND_NAME} className={`font-display text-4xl md:col-start-2 md:row-start-1 md:text-5xl ${FOCUS}`}>
        {BRAND_WORDMARK}
      </Link>
      <div className="flex w-full flex-wrap items-center justify-center gap-x-6 md:contents">
        <nav
          aria-label="Secciones"
          className="flex gap-6 text-sm font-black uppercase md:col-start-1 md:row-start-1 md:justify-self-start"
        >
          {SECTIONS.map(({ href, label }) => (
            <Link key={href} href={href} className={`py-1 ${FOCUS}`}>
              {label}
            </Link>
          ))}
        </nav>
        <SearchForm />
      </div>
    </header>
  )
}
