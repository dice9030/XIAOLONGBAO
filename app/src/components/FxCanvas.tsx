import type { CSSProperties } from 'react'
import { useFx } from '../hooks/useFx'
import type { FxType } from '../lib/fx'

/** Canvas decorativo con brasas, vapor o llama (se pausa fuera de viewport). */
export function FxCanvas({ type, n, spread, className = 'fx', style }: { type: FxType; n: number; spread?: number; className?: string; style?: CSSProperties }) {
  const ref = useFx<HTMLCanvasElement>(type, n, spread)
  return <canvas ref={ref} className={className} style={style} aria-hidden="true" />
}
