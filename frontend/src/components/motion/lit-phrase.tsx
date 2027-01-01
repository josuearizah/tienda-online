'use client'

import { useEffect, useRef, useState } from 'react'

const MOTION = '(prefers-reduced-motion: no-preference)'

type Props = { text: string; accent: string; className?: string }

/**
 * The brand phrase, whose words light up as the page goes down (DESIGN.md, «Movimiento»). The
 * words still out are gray, which reads on black (D6); all are lit until this code runs.
 */
export function LitPhrase({ text, accent, className }: Props) {
  const plain = text.split(' ')
  const words = [...plain, ...accent.split(' ')]
  const ref = useRef<HTMLParagraphElement>(null)
  const [lit, setLit] = useState(words.length)

  useEffect(() => {
    if (!window.matchMedia?.(MOTION).matches) return
    function update() {
      const phrase = ref.current
      if (!phrase) return
      // From the moment it is well inside the screen until it is a third from the top.
      const progress = (window.innerHeight * 0.85 - phrase.getBoundingClientRect().top) / (window.innerHeight * 0.5)
      // On a tall screen the page may end before the phrase gets that high.
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      setLit(atEnd ? words.length : Math.ceil(Math.min(1, Math.max(0, progress)) * words.length))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [words.length])

  return (
    <p ref={ref} className={className}>
      {words.map((word, index) => (
        <span key={index}>
          {index > 0 && ' '}
          <span
            data-dim={index >= lit ? '' : undefined}
            className={`motion-safe:transition-colors motion-safe:duration-300 data-dim:text-dim ${index >= plain.length ? 'text-accent-red' : ''}`}
          >
            {word}
          </span>
        </span>
      ))}
    </p>
  )
}
