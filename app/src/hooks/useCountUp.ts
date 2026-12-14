import { useEffect, useRef, useState } from 'react'
import { clamp, lerp, RM } from '../lib/env'

/** Cuenta animada hacia `value` (400 ms, ease-out cúbico). */
export function useCountUp(value: number) {
  const [shown, setShown] = useState(value)
  const cur = useRef(value)
  useEffect(() => {
    if (RM) { cur.current = value; setShown(value); return }
    const from = cur.current, t0 = performance.now()
    let raf = 0
    const tick = (t: number) => {
      const k = clamp((t - t0) / 400, 0, 1)
      cur.current = Math.round(lerp(from, value, 1 - Math.pow(1 - k, 3)))
      setShown(cur.current)
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value])
  return shown
}
