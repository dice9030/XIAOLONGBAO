import { useEffect, useRef, type CSSProperties } from 'react'
import { clamp, RM } from '../lib/env'
import { registerScroll } from '../lib/layout'
import { FxCanvas } from './FxCanvas'
import { Ic } from './Icons'
import { DishImg, Photo } from './Media'
import { Reveal } from './Reveal'

/* 11. Banda gigante: dos líneas que se desplazan en X con el scroll y pasan de contorno a relleno,
   y mosaico Fuego (llama en vivo) / Wok hei / Vapor. */
const L1 = 'Vapor ◆ Wok hei ◆ Dim sum ◆ Vapor ◆ Wok hei ◆ Dim sum ◆'
const L2 = 'Al momento ◆ Desde el primer fuego ◆ Al momento ◆ Desde el primer fuego ◆'

export function Giant() {
  const sec = useRef<HTMLElement>(null), g1 = useRef<HTMLDivElement>(null), g2 = useRef<HTMLDivElement>(null)
  useEffect(() => registerScroll(() => {
    const a = g1.current!, b = g2.current!
    if (RM) { a.style.setProperty('--p', '1'); b.style.setProperty('--p', '1'); return }
    const r = sec.current!.getBoundingClientRect()
    if (r.bottom < 0 || r.top > innerHeight) return
    const p = clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1)
    a.style.transform = `translate3d(${-p * 22}%,0,0)`; b.style.transform = `translate3d(${-22 + p * 22}%,0,0)`
    a.style.setProperty('--p', clamp(p * 1.7 - 0.25, 0, 1).toFixed(3)); b.style.setProperty('--p', clamp(p * 1.7 - 0.55, 0, 1).toFixed(3))
  }), [])
  return (
    <section className="giant" id="banda" aria-label="Vapor, wok hei y dim sum" ref={sec}>
      <div className="gt" ref={g1} aria-hidden="true"><span className="out">{L1}</span><span className="fill">{L1}</span></div>
      <div className="wrap">
        <Reveal className="mosaic">
          <div className="tile tile-fire"><FxCanvas type="flame" n={190} /><span className="lab y">Fuego</span></div>
          <div className="tile"><Photo name="ambient-1" alt="Cocinero salteando en el wok entre llamas" c="#ff7a2a" w={900} h={1400} /><span className="lab w">Wok hei</span></div>
          <div className="tile" style={{ background: 'radial-gradient(70% 60% at 50% 60%,#3a1a12,#0c0605)' } as CSSProperties}>
            <DishImg file="dish-dimsum" c="#D9B26A" alt="Cesta de dim sum al vapor" />
            <FxCanvas type="steam" n={30} style={{ mixBlendMode: 'screen' }} />
            <span className="lab w">Vapor</span>
          </div>
          <a className="btn btn-y" href="#reserva">Reservar ahora <Ic /></a>
        </Reveal>
      </div>
      <div className="gt" ref={g2} aria-hidden="true"><span className="out">{L2}</span><span className="fill">{L2}</span></div>
    </section>
  )
}
