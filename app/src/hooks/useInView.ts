import { useEffect, useRef, type RefObject } from 'react'

/** Guarda en un ref si el elemento está en viewport (sin re-render). */
export function useInViewRef(target: RefObject<Element | null>, opts: IntersectionObserverInit, onChange?: (v: boolean) => void) {
  const vis = useRef(false)
  const cb = useRef(onChange)
  cb.current = onChange
  useEffect(() => {
    const el = target.current
    if (!el) return
    const io = new IntersectionObserver(es => { vis.current = es[es.length - 1].isIntersecting; cb.current?.(vis.current) }, opts)
    io.observe(el)
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target])
  return vis
}
