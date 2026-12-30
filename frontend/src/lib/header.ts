import { useEffect, useState } from 'react'

/** Where the fixed demo notice and header end, so what sticks below them does not hide under them. */
export function headerBottom(): number {
  return document.querySelector('header')?.parentElement?.getBoundingClientRect().bottom ?? 0
}

/** The same, following the header when it gets smaller. Only for client components. */
export function useHeaderBottom() {
  const [bottom, setBottom] = useState(0)

  useEffect(() => {
    const measure = () => setBottom(Math.round(headerBottom()))
    // The header finishes shrinking a moment after the scroll that started it.
    const later = () => {
      measure()
      window.setTimeout(measure, 350)
    }
    later()
    window.addEventListener('scroll', later, { passive: true })
    window.addEventListener('resize', later)
    return () => {
      window.removeEventListener('scroll', later)
      window.removeEventListener('resize', later)
    }
  }, [])

  return bottom
}
