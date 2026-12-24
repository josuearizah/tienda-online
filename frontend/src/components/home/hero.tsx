'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { HOME_HEADLINE, HOME_HEADLINE_ACCENT } from '@/lib/copy'

/** Decorative photos (public/home/CREDITS.md): phones show only the first one. */
const PHOTOS = ['/home/portada-mujer.webp', '/home/portada-hombre.webp', '/home/portada-pareja.webp']

const SECTION_BUTTON =
  'flex-1 border-2 border-white py-3 text-center font-button tracking-widest uppercase hover:bg-white hover:text-black md:w-56 md:flex-none'

/** Main block of the home page: tinted photos, the headline and the two sections (RF-006). */
export function Hero() {
  return (
    <>
      <div className="relative grid h-[calc(100svh-12rem)] max-h-[900px] min-h-[460px] grid-cols-1 overflow-hidden md:grid-cols-3 md:gap-0.5">
        {PHOTOS.map((src, index) => (
          <HeroPhoto key={src} src={src} first={index === 0} />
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
          {HOME_HEADLINE} <br className="md:hidden" />
          <span className="font-graffiti text-accent-red">{HOME_HEADLINE_ACCENT}</span>
        </h1>
        <div className="flex w-full gap-3 md:w-auto md:gap-4">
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
function HeroPhoto({ src, first }: { src: string; first: boolean }) {
  const [failed, setFailed] = useState(false)

  return (
    <div className={`relative bg-surface ${first ? '' : 'hidden md:block'}`}>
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
          className="object-cover contrast-125 grayscale"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  )
}
