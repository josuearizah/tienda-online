'use client'

import Image from 'next/image'
import Link from 'next/link'
import { type KeyboardEvent, useCallback, useId, useRef, useState } from 'react'
import { categoryHref, HOME_CATEGORIES } from '@/lib/home-content'
import { useCloseOnBack, useCloseOutside } from './use-close-on-back'

/**
 * «Categorías» of wide screens: a panel with a photo per category under the header (RF-003). It is
 * placed against the header, the closest positioned ancestor.
 */
export function CategoriesMenu() {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const wrapper = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const panel = useId()
  useCloseOnBack(open, close)
  const onBlur = useCloseOutside(open, wrapper, close)

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !open) return
    close()
    button.current?.focus()
  }

  return (
    <div ref={wrapper} onKeyDown={onKeyDown} onBlur={onBlur}>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={open ? panel : undefined}
        onClick={() => setOpen(!open)}
        className="cursor-pointer py-1 font-extrabold uppercase active:text-accent-red"
      >
        Categorías
      </button>
      {open && (
        <nav
          id={panel}
          aria-label="Categorías"
          className="absolute inset-x-0 top-full border-b-[3px] border-brand bg-black px-10 py-6 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-2 motion-safe:duration-300"
        >
          <ul className="mx-auto grid max-w-3xl grid-cols-4 gap-4">
            {HOME_CATEGORIES.map(({ slug, name, photo }) => (
              <li key={slug}>
                <Link href={categoryHref(slug)} onClick={close} className="group flex flex-col gap-2">
                  <span className="relative block aspect-[3/4] bg-surface">
                    <Image src={photo} alt="" fill sizes="180px" className="object-cover" />
                  </span>
                  <span className="group-hover:underline">{name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  )
}
