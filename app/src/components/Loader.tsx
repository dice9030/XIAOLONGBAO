import { useEffect, useState } from 'react'
import { RM } from '../lib/env'
import { FxCanvas } from './FxCanvas'
import { Logo } from './Logo'

/* 0. Pantalla de carga: brasas, logo con llama, barra de 2.6 s y doble cortina que sube.
   Espera a las fuentes (máx. 2.5 s) y como mínimo 2.8 s (0.9 s con movimiento reducido). */
export function Loader({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState<'on' | 'out' | 'gone'>('on')
  useEffect(() => {
    document.body.classList.add('lock')
    const t0 = performance.now()
    const ts: number[] = []
    let dead = false
    Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]).then(() => {
      if (dead) return
      const wait = Math.max(0, (RM ? 900 : 2800) - (performance.now() - t0))
      ts.push(window.setTimeout(() => {
        setPhase('out'); document.body.classList.remove('lock')
        ts.push(window.setTimeout(onDone, RM ? 0 : 420))
        ts.push(window.setTimeout(() => setPhase('gone'), 1000))
      }, wait))
    })
    return () => { dead = true; ts.forEach(clearTimeout); document.body.classList.remove('lock') }
  }, [onDone])

  if (phase === 'gone') return null
  const out = phase === 'out' ? ' out' : ''
  const rmStyle = RM && phase === 'out' ? { transition: 'opacity .3s', opacity: 0 } : undefined
  return (
    <>
      <div className={'loader' + out} role="status" aria-live="polite" style={rmStyle}>
        <FxCanvas type="embers" n={80} />
        <div className="ld-in">
          <div className="ld-logo"><Logo id="lo" /></div>
          <p className="ld-sub">Cocina china · Bar de cócteles · Lima</p>
        </div>
        <p className="ld-txt">Encendiendo el wok...</p>
        <div className="ld-bar" aria-hidden="true"><i /></div>
      </div>
      <div className={'curtain2' + out} aria-hidden="true" style={rmStyle} />
    </>
  )
}
