'use client'

import { Pause, Play } from 'lucide-react'
import { useState } from 'react'
import { MARQUEE_WORDS } from '@/lib/copy'

/** Half of the copies scroll out while the other half takes their place (globals.css). */
const COPIES = 4

/**
 * Moving strip of the home page (RF-007). Its button stops it, and so does the pointer over it. With
 * «reducir movimiento» it stays still, so there is nothing to stop.
 */
export function Marquee() {
  const [paused, setPaused] = useState(false)
  const Icon = paused ? Play : Pause

  return (
    <div className="flex items-center bg-action-red">
      <div className="min-w-0 flex-1 overflow-hidden">
        <div
          data-marquee
          aria-hidden="true"
          className={`flex w-max animate-[marquee_28s_linear_infinite] hover:[animation-play-state:paused] motion-reduce:animate-none ${paused ? '[animation-play-state:paused]' : ''}`}
        >
          {Array.from({ length: COPIES }, (_, copy) =>
            MARQUEE_WORDS.map((word) => (
              <span
                key={`${copy}-${word}`}
                className="px-5 py-2 font-graffiti text-[28px] whitespace-nowrap after:ml-10 after:content-['✦'] lg:text-5xl"
              >
                {word}
              </span>
            )),
          )}
        </div>
      </div>
      <button
        type="button"
        aria-label={paused ? 'Reanudar' : 'Pausar'}
        onClick={() => setPaused(!paused)}
        className="mx-2 grid size-11 shrink-0 cursor-pointer place-items-center bg-black motion-reduce:hidden"
      >
        <Icon aria-hidden="true" className="size-5" />
      </button>
    </div>
  )
}
