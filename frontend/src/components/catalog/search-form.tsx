'use client'

import { Search } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { type FormEvent, useEffect, useRef, useState } from 'react'

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-4'

/**
 * Header search (RF-011): a «Buscar» button that opens the field below the header. Sending it goes
 * to /buscar, which shows the whole store when nothing was written. It returns two elements, placed
 * by the grid of site-header.tsx.
 */
export function SearchForm() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const field = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) field.current?.focus()
  }, [open])

  function send(event: FormEvent) {
    event.preventDefault()
    const text = field.current?.value.trim() ?? ''
    setOpen(false)
    router.push(text ? `/buscar?${new URLSearchParams({ q: text })}` : '/buscar')
  }

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`py-1 text-sm font-black uppercase md:col-start-3 md:row-start-1 md:justify-self-end ${FOCUS}`}
      >
        Buscar
      </button>
      {open && (
        <form
          role="search"
          onSubmit={send}
          className="flex w-full basis-full items-center gap-2 pt-2 md:col-span-3 md:row-start-2"
        >
          <input
            ref={field}
            type="search"
            name="q"
            maxLength={100}
            aria-label="Buscar en la tienda"
            placeholder="Buscar en la tienda"
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                setOpen(false)
                button.current?.focus()
              }
            }}
            className={`min-w-0 flex-1 border-b-2 border-white bg-black py-2 text-lg ${FOCUS}`}
          />
          <button type="submit" aria-label="Enviar búsqueda" className={`grid size-11 place-items-center ${FOCUS}`}>
            <Search aria-hidden="true" className="size-5" />
          </button>
        </form>
      )}
    </>
  )
}
