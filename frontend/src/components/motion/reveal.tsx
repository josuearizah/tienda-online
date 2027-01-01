'use client'

import { type CSSProperties, type ReactNode, useEffect, useRef } from 'react'

const MOTION = '(prefers-reduced-motion: no-preference)'

/** What was already shown, by page and id: it does not appear again (HU-5). */
const shown = new Set<string>()

type Props = {
  as?: 'div' | 'li' | 'span'
  id: string
  /** Place in its list, so neighbours come in one after another. */
  index?: number
  className?: string
  children: ReactNode
}

/**
 * Appears as it gets on the screen while going down (DESIGN.md, «Movimiento»; styles in
 * globals.css). It is visible by default: only what is below the screen, once this code runs, waits.
 */
export function Reveal({ as = 'div', id, index = 0, className, children }: Props) {
  const Tag = as as 'div'
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = ref.current
    const key = `${window.location.pathname}|${id}`
    if (!element || shown.has(key) || !window.matchMedia?.(MOTION).matches) return
    // Later, so that running the effect twice in a row (development) still shows the appearance.
    queueMicrotask(() => shown.add(key))
    // Hiding what is already on the screen would make it blink.
    if (element.getBoundingClientRect().top < window.innerHeight) return

    element.dataset.reveal = 'waiting'
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      element.dataset.reveal = 'in'
      observer.disconnect()
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
      delete element.dataset.reveal
    }
  }, [id])

  return (
    <Tag ref={ref} className={className} style={{ '--reveal-delay': `${(index % 4) * 90}ms` } as CSSProperties}>
      {children}
    </Tag>
  )
}
