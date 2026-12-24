import { type FocusEvent, type RefObject, useEffect } from 'react'

/**
 * The header stays when the page changes, so what it has open must be closed: links close it when
 * pressed and this closes it on «atrás» and «adelante» (research.md, D5).
 */
export function useCloseOnBack(open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return
    window.addEventListener('popstate', close)
    return () => window.removeEventListener('popstate', close)
  }, [open, close])
}

/**
 * For panels of wide screens, which are not dialogs: closes them when the visitor presses outside
 * `wrapper`, and returns the handler that closes them when the focus moves out, so they never
 * cover what has it.
 */
export function useCloseOutside(open: boolean, wrapper: RefObject<HTMLElement | null>, close: () => void) {
  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) close()
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open, wrapper, close])

  // Safari focuses nothing when a link is clicked, so only a focus that goes elsewhere closes it.
  return (event: FocusEvent) => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close()
  }
}
