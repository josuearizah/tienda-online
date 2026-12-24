'use client'

import { ArrowUp } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { CONTENT_ID } from '@/components/skip-link'
import { BRAND_WORDMARK, DEMO_NOTICE } from '@/lib/copy'
import { categoryHref, HOME_CATEGORIES } from '@/lib/home-content'

const LINK = 'flex min-h-11 items-center hover:underline active:text-accent-red'

const SECTIONS = [
  { href: '/hombre', label: 'Hombre' },
  { href: '/mujer', label: 'Mujer' },
]

/** Store footer (RF-005): stacked columns on phones and tablets, four on wide screens. */
export function SiteFooter() {
  return (
    <footer className="mt-12 border-t-[3px] border-brand px-4 py-10 text-sm lg:px-14">
      <div className="mx-auto grid max-w-[1440px] gap-8 lg:grid-cols-4">
        <Column title="Tienda">
          {SECTIONS.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} className={LINK}>
                {label}
              </Link>
            </li>
          ))}
        </Column>
        <Column title="Categorías">
          {HOME_CATEGORIES.map(({ slug, name }) => (
            <li key={slug}>
              <Link href={categoryHref(slug)} className={LINK}>
                {name}
              </Link>
            </li>
          ))}
        </Column>
        <Column title="Información">
          <li>
            <Link href="/estado" className={LINK}>
              Estado de la tienda
            </Link>
          </li>
        </Column>
        <Column title="Demostración">
          <li className="py-3 text-muted-foreground">{DEMO_NOTICE}</li>
          <li>
            <a href="https://unsplash.com/license" className={LINK}>
              Fotos: Unsplash
            </a>
          </li>
        </Column>
      </div>
      <p className="mt-10 text-center font-display text-[18vw] leading-none lg:text-[11rem]">{BRAND_WORDMARK}</p>
      <button
        type="button"
        onClick={() => {
          window.scrollTo({ top: 0 })
          // The keyboard goes on from the start too, not from this button.
          document.getElementById(CONTENT_ID)?.focus({ preventScroll: true })
        }}
        className="mx-auto mt-6 flex min-h-11 cursor-pointer items-center gap-2 text-[13px] font-extrabold uppercase active:text-accent-red"
      >
        <ArrowUp aria-hidden="true" className="size-5" />
        Volver arriba
      </button>
    </footer>
  )
}

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="mb-2 text-[13px] font-extrabold uppercase">{title}</h2>
      <ul>{children}</ul>
    </div>
  )
}
