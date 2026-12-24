'use client'

import { Menu } from 'lucide-react'
import Link from 'next/link'
import { useCallback, useState } from 'react'
import { DemoBanner } from '@/components/demo-banner'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { categoryHref, HOME_CATEGORIES } from '@/lib/home-content'
import { useCloseOnBack } from './use-close-on-back'

const LINK = 'flex min-h-12 items-center font-extrabold uppercase active:text-accent-red'

/** Full-screen menu of phones and tablets (RF-003). The panel keeps the focus and Escape closes it. */
export function MobileMenu() {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  useCloseOnBack(open, close)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label="Menú"
        className="col-start-1 row-start-1 grid size-11 cursor-pointer place-items-center justify-self-start active:text-accent-red lg:hidden"
      >
        <Menu aria-hidden="true" className="size-6" />
      </SheetTrigger>
      <SheetContent
        side="top"
        className="gap-2 overflow-y-auto overscroll-contain bg-black px-6 py-4 data-[side=top]:h-dvh"
      >
        <SheetTitle className="flex min-h-11 items-center font-display text-3xl">Menú</SheetTitle>
        <SheetDescription className="sr-only">Secciones y categorías de la tienda.</SheetDescription>
        <nav aria-label="Menú de la tienda">
          <ul className="text-2xl">
            {[
              { href: '/hombre', label: 'Hombre' },
              { href: '/mujer', label: 'Mujer' },
            ].map(({ href, label }) => (
              <li key={href}>
                <Link href={href} onClick={close} className={LINK}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-4 border-t border-border pt-4 text-base">
            {HOME_CATEGORIES.map(({ slug, name }) => (
              <li key={slug}>
                <Link href={categoryHref(slug)} onClick={close} className={LINK}>
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {/* The menu covers the notice of the page, which must stay in sight. */}
        <div className="mt-auto">
          <DemoBanner />
        </div>
      </SheetContent>
    </Sheet>
  )
}
