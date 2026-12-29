'use client'

import { type ReactNode, useEffect, useRef } from 'react'

/**
 * The row of category accesses. Phones swipe it, so the chosen one is brought to the middle
 * (specs/003-store-design, RF-012). Only the row moves, never the page.
 */
export function CategoryRow({ chosen, children }: { chosen: string; children: ReactNode }) {
  const row = useRef<HTMLUListElement>(null)

  const arrived = useRef(false)

  useEffect(() => {
    const list = row.current
    if (!list) return
    // A row already moved when the page comes alive was swiped by the visitor: leave it there.
    const swiped = !arrived.current && list.scrollLeft > 0
    arrived.current = true

    const item = list.querySelector<HTMLElement>('[aria-current="page"]')?.parentElement
    if (swiped || !item) return
    const end = item.offsetLeft + item.offsetWidth
    if (item.offsetLeft >= list.scrollLeft && end <= list.scrollLeft + list.clientWidth) return
    list.scrollLeft = item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2
  }, [chosen])

  // The padding leaves room for the focus outline; `relative` makes the offsets count from here.
  return (
    <ul ref={row} className="relative flex gap-2 overflow-x-auto p-1.5 md:flex-wrap md:justify-center">
      {children}
    </ul>
  )
}
