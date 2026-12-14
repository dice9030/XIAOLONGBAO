import { useEffect, useRef } from 'react'

/** setInterval con callback siempre actualizado; `ms = null` lo detiene. */
export function useInterval(fn: () => void, ms: number | null) {
  const cb = useRef(fn)
  cb.current = fn
  useEffect(() => {
    if (ms === null) return
    const id = setInterval(() => cb.current(), ms)
    return () => clearInterval(id)
  }, [ms])
}
