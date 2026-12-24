'use client'

import { type FocusEvent, type ReactNode, useEffect, useRef, useState } from 'react'

/** Wide screens tall enough for a whole card, whose visitor accepts movement (research.md, D6). */
const PINS = '(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)'

/** Where the fixed notice and header end. */
const headerBottom = () => document.querySelector('header')?.parentElement?.getBoundingClientRect().bottom ?? 0

type Props = { title: string; heading?: ReactNode; children: ReactNode }

/**
 * A row of products that is swiped sideways. On wide screens the block stays in place and the row
 * moves as the page scrolls; that only happens once this code runs, so nothing is hidden without it.
 */
export function StreetTrack({ title, heading = title, children }: Props) {
  const section = useRef<HTMLElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const [pinned, setPinned] = useState(false)

  useEffect(() => {
    const media = window.matchMedia?.(PINS)
    if (!media) return
    const update = () => setPinned(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!pinned) return
    const box = section.current!
    const row = list.current!
    const stick = box.firstElementChild as HTMLElement

    // One pixel of page scroll moves the row one pixel.
    const move = () => {
      const top = headerBottom()
      const height = window.innerHeight - top
      const distance = Math.max(0, row.scrollWidth - frame.current!.clientWidth)
      box.style.height = `${height + distance}px`
      stick.style.top = `${top}px`
      stick.style.height = `${height}px`
      const progress = distance ? Math.min(1, Math.max(0, (top - box.getBoundingClientRect().top) / distance)) : 0
      row.style.transform = `translateX(${-progress * distance}px)`
      if (bar.current) bar.current.style.transform = `scaleX(${progress})`
    }
    move()
    window.addEventListener('scroll', move, { passive: true })
    window.addEventListener('resize', move)
    return () => {
      window.removeEventListener('scroll', move)
      window.removeEventListener('resize', move)
      for (const element of [box, stick, row]) element.removeAttribute('style')
    }
  }, [pinned])

  /** Scrolls the page until the product the keyboard reached is in sight. */
  function onFocus(event: FocusEvent) {
    const target = event.target as HTMLElement
    if (!pinned || !target.matches(':focus-visible')) return
    const item = target.closest('li')!
    const row = list.current!
    const first = row.firstElementChild as HTMLElement
    requestAnimationFrame(() => {
      const top = headerBottom()
      const distance = row.scrollWidth - frame.current!.clientWidth
      const wanted = Math.min(distance, Math.max(0, item.offsetLeft - first.offsetLeft))
      const start = section.current!.getBoundingClientRect().top + window.scrollY - top
      window.scrollTo({ top: start + wanted })
    })
  }

  return (
    <section ref={section} aria-label={title} data-pinned={pinned} className="bg-night">
      <div className={pinned ? 'sticky flex flex-col justify-center' : 'py-14'}>
        <h2 className="mb-6 px-4 font-display text-5xl leading-none lg:px-14 lg:text-[104px]">{heading}</h2>
        <div ref={frame} className={pinned ? 'overflow-x-clip' : ''}>
          <ul
            ref={list}
            onFocus={onFocus}
            className={
              pinned
                ? 'relative flex w-max gap-6 px-14 [&>li]:w-[min(340px,38vh)]'
                : // «relative» keeps the hidden texts of the cards inside the row; outside, they widen the page.
                  'relative flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-3 lg:scroll-px-14 lg:px-14 [&>li]:w-[70vw] [&>li]:max-w-[340px]'
            }
          >
            {children}
          </ul>
        </div>
        {pinned && (
          <div aria-hidden="true" className="mx-14 mt-6 h-[3px] bg-border">
            <div ref={bar} className="h-full origin-left scale-x-0 bg-accent-red" />
          </div>
        )}
      </div>
    </section>
  )
}
