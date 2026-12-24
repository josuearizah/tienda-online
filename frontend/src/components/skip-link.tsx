import type { ReactNode } from 'react'

/** Where «Saltar al contenido» and «Volver arriba» leave the focus (research.md, D11). */
export const CONTENT_ID = 'contenido'

/** First thing reached with the keyboard: skips the header (RF-020). */
export function SkipLink() {
  return (
    <a
      href={`#${CONTENT_ID}`}
      className="sr-only font-extrabold uppercase focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:bg-action-red focus:px-4 focus:py-3 focus:text-white"
    >
      Saltar al contenido
    </a>
  )
}

/**
 * The single destination of the link, around the page. It lives in the layout because Next keeps
 * left pages hidden in the document, so an id inside each page would be repeated.
 */
export function MainContent({ children }: { children: ReactNode }) {
  return (
    // It is not a control: the outline around the whole page would say nothing.
    <div id={CONTENT_ID} tabIndex={-1} className="flex flex-1 flex-col focus-visible:outline-hidden">
      {children}
    </div>
  )
}
