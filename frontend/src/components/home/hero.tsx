'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { HOME_HEADLINE, HOME_HEADLINE_ACCENT } from '@/lib/copy'

/** Decorative photos (public/home/CREDITS.md): phones show only the first one. */
const PHOTOS = ['/home/portada-mujer.webp', '/home/portada-hombre.webp', '/home/portada-pareja.webp']

const SECTION_BUTTON =
  'flex-1 border-2 border-white py-3 text-center font-button tracking-widest uppercase hover:bg-white hover:text-black md:w-56 md:flex-none'

/** The entrance happens once a visit: not again when coming back to the home page. */
let entered = false

/** Main block of the home page: tinted photos, the headline and the two sections (RF-006). */
export function Hero() {
  const [done, setDone] = useState(entered)
  const rise = done ? '' : 'motion-safe:animate-hero-up'

  const photos = useRef<HTMLDivElement>(null)

  // The photos are the longest part of the entrance: when one has come in, it is over. They are
  // asked rather than listened to, because this code may run after they are already in.
  useEffect(() => {
    const zoom = photos.current
      ?.getAnimations?.({ subtree: true })
      .find((animation) => (animation as CSSAnimation).animationName === 'hero-zoom')
    zoom?.finished.then(
      () => {
        entered = true
        setDone(true)
      },
      // Cancelled by leaving the page before the end: it enters again next time.
      () => {},
    )
  }, [])

  return (
    <>
      <div ref={photos} className="relative grid h-[calc(100svh-12rem)] max-h-[900px] min-h-[460px] grid-cols-1 overflow-hidden md:grid-cols-3 md:gap-0.5">
        {PHOTOS.map((src, index) => (
          <HeroPhoto key={src} src={src} first={index === 0} zoom={done ? '' : 'motion-safe:animate-hero-zoom'} />
        ))}
        {/* The blue tint is only for the big photos (RF-016); it fades to black under the headline. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mix-blend-multiply"
          style={{ background: 'linear-gradient(transparent 35%, #000), var(--brand-bright)' }}
        />
      </div>

      <div className="relative -mt-36 flex flex-col items-center gap-6 px-4 pb-8 md:-mt-52">
        <h1 className="text-center font-display text-[56px] leading-none md:text-[clamp(72px,10vw,144px)]">
          <span className={`inline-block [animation-delay:350ms] ${rise}`}>{HOME_HEADLINE}</span> <br className="md:hidden" />
          <span className={`inline-block font-graffiti text-accent-red [animation-delay:600ms] ${rise}`}>
            {HOME_HEADLINE_ACCENT}
          </span>
        </h1>
        <div className={`flex w-full gap-3 [animation-delay:850ms] md:w-auto md:gap-4 ${rise}`}>
          <Link href="/hombre" className={SECTION_BUTTON}>
            Hombre
          </Link>
          <Link href="/mujer" className={SECTION_BUTTON}>
            Mujer
          </Link>
        </div>
      </div>
    </>
  )
}

/** One photo, or a marker with a description where it does not load. */
function HeroPhoto({ src, first, zoom }: { src: string; first: boolean; zoom: string }) {
  const [failed, setFailed] = useState(false)

  return (
    <div className={`relative overflow-hidden bg-surface ${first ? '' : 'hidden md:block'}`}>
      {failed ? (
        <div role="img" aria-label="No se pudo cargar la foto de portada" className="h-full" />
      ) : (
        <Image
          src={src}
          alt=""
          fill
          sizes="(min-width: 768px) 34vw, 100vw"
          loading={first ? 'eager' : 'lazy'}
          fetchPriority={first ? 'high' : 'auto'}
          className={`object-cover contrast-125 grayscale ${zoom}`}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  )
}
