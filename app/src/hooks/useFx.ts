import { useEffect, useRef } from 'react'
import { FX, type FxType } from '../lib/fx'

/** Monta un efecto de canvas (brasas/vapor/llama) y lo destruye al desmontar. */
export function useFx<T extends HTMLCanvasElement>(type: FxType, n: number, spread?: number) {
  const ref = useRef<T>(null)
  useEffect(() => {
    if (!ref.current) return
    const fx = new FX(ref.current, type, n, spread)
    return () => fx.destroy()
  }, [type, n, spread])
  return ref
}
