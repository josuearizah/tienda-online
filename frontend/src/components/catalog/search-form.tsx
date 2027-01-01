'use client'

import { Search } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { type FormEvent, type KeyboardEvent, useCallback, useEffect, useRef, useState } from 'react'
import { DemoBanner } from '@/components/demo-banner'
import { useCloseOnBack, useCloseOutside } from '@/components/navigation/use-close-on-back'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-4'

/** The same width from which the header shows the sections (site-header.tsx). */
const WIDE_SCREEN = '(min-width: 1024px)'

/**
 * Header search (RF-004): a button that opens the field, full screen on phones and tablets and as
 * a panel under the header on wide screens. Sending it goes to /buscar, which shows the whole store
 * when nothing was written. Its elements are placed by the grid of site-header.tsx.
 */
export function SearchForm() {
  const router = useRouter()
  // How it was opened, or null while closed.
  const [shown, setShown] = useState<'dialog' | 'panel' | null>(null)
  const close = useCallback(() => setShown(null), [])
  const wrapper = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const field = useRef<HTMLInputElement>(null)
  useCloseOnBack(shown !== null, close)
  const onBlur = useCloseOutside(shown === 'panel', wrapper, close)

  useEffect(() => {
    if (shown === 'panel') field.current?.focus()
  }, [shown])

  function toggle() {
    const wide = window.matchMedia?.(WIDE_SCREEN).matches
    setShown(shown ? null : wide ? 'panel' : 'dialog')
  }

  function send(event: FormEvent) {
    event.preventDefault()
    const text = field.current?.value.trim() ?? ''
    close()
    router.push(text ? `/buscar?${new URLSearchParams({ q: text })}` : '/buscar')
  }

  // The dialog closes itself with Escape; the panel is closed here.
  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || shown !== 'panel') return
    close()
    button.current?.focus()
  }

  const form = (
    <form role="search" onSubmit={send} className="mx-auto flex w-full max-w-3xl items-center gap-2">
      <input
        ref={field}
        type="search"
        name="q"
        maxLength={100}
        autoComplete="off"
        aria-label="Buscar en la tienda"
        placeholder="Buscar en la tienda"
        className={`min-w-0 flex-1 border-b-2 border-white bg-black py-3 text-lg ${FOCUS}`}
      />
      <button
        type="submit"
        aria-label="Enviar búsqueda"
        className={`grid size-11 cursor-pointer place-items-center active:text-accent-red ${FOCUS}`}
      >
        <Search aria-hidden="true" className="size-5" />
      </button>
    </form>
  )

  return (
    <div
      ref={wrapper}
      className="contents"
      // A dialog is drawn elsewhere and keeps the focus: these are only for the panel.
      onKeyDown={onKeyDown}
      onBlur={shown === 'panel' ? onBlur : undefined}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={shown !== null}
        aria-label="Buscar"
        onClick={toggle}
        className={`col-start-3 row-start-1 grid size-11 cursor-pointer place-items-center justify-self-end active:text-accent-red ${FOCUS}`}
      >
        <Search aria-hidden="true" className="size-6" />
      </button>
      {shown === 'panel' && (
        <div className="absolute inset-x-0 top-full border-b-[3px] border-brand bg-black px-10 py-6 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-2 motion-safe:duration-300">
          {form}
        </div>
      )}
      <Sheet open={shown === 'dialog'} onOpenChange={(open) => !open && close()}>
        <SheetContent
          side="top"
          className="gap-4 overflow-y-auto overscroll-contain bg-black px-6 py-4 data-[side=top]:h-dvh"
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            field.current?.focus()
          }}
          // There is no trigger of its own, so the focus is given back by hand.
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            button.current?.focus()
          }}
        >
          <SheetTitle className="flex min-h-11 items-center font-display text-3xl">Buscar</SheetTitle>
          <SheetDescription className="sr-only">Escribe el nombre de una prenda.</SheetDescription>
          {form}
          <div className="mt-auto">
            <DemoBanner />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
