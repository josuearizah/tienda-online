'use client'

import Image from 'next/image'
import { useState } from 'react'

type Props = {
  src: string | null
  name: string
  /** Widths the photo takes on screen, so the browser downloads a suitable size. */
  sizes: string
  /** Second photo shown while the pointer is over an ancestor marked `group/photo`. */
  hoverSrc?: string | null
  /** Cards have no line around the photo (DESIGN.md, «Fotos»). */
  framed?: boolean
}

/**
 * Product photo at 4:5 (DESIGN.md, «Formas»). Without a photo, or when it does not load, shows a
 * placeholder with alternative text so the page stays usable.
 */
export function ProductPhoto({ src, name, sizes, hoverSrc, framed = true }: Props) {
  const [failed, setFailed] = useState(false)
  const [hoverFailed, setHoverFailed] = useState(false)

  return (
    <div className={`relative aspect-[4/5] w-full ${framed ? 'border border-border' : 'bg-surface'}`}>
      {src && !failed ? (
        <Image src={src} alt={`Foto de ${name}`} fill sizes={sizes} className="object-cover" onError={() => setFailed(true)} />
      ) : (
        <div
          role="img"
          aria-label={`Foto no disponible de ${name}`}
          className="grid h-full place-items-center text-sm text-muted-foreground"
        >
          Sin foto
        </div>
      )}
      {hoverSrc && !hoverFailed && (
        // Decorative, and not displayed without a pointer, so phones do not download it.
        <Image
          src={hoverSrc}
          alt=""
          fill
          sizes={sizes}
          className="hidden object-cover opacity-0 duration-500 group-hover/photo:opacity-100 motion-safe:transition-opacity [@media(hover:hover)]:block"
          onError={() => setHoverFailed(true)}
        />
      )}
    </div>
  )
}
