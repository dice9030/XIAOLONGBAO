import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { D } from '../data/menu'
import { PROMOS } from '../data/promos'
import { useInViewRef } from '../hooks/useInView'
import { useInterval } from '../hooks/useInterval'
import { img, NOAUTO, RM } from '../lib/env'
import { registerLayout } from '../lib/layout'
import { Ic, ILeft, IRight } from './Icons'
import { Dish, useImgState } from './Media'

/* 9. Promociones: carteles en carrusel centrado con arrastre, flechas, puntos y autoplay (5 s). */
function PosterArt({ i }: { i: number }) {
  const p = PROMOS[i]
  const s = useImgState()
  const seal = p.seal && <span className="seal">{p.seal[0]}<small>{p.seal[1]}</small></span>
  if (!p.art) return <div className="p-art css" style={{ '--c': D[p.dish].c } as CSSProperties}><Dish k={p.dish} />{seal}</div>
  return (
    <div className={'p-art fb ph' + s.wrap} style={{ '--c': D[p.dish].c } as CSSProperties}>
      <img src={img(p.art)} alt="" loading="lazy" decoding="async" draggable={false} width={1200} height={1500} className={s.img} {...s.on} />
      {seal}
    </div>
  )
}

export function Promos() {
  const [pi, setPi] = useState(0)
  const piRef = useRef(0)
  const track = useRef<HTMLDivElement>(null)
  const off = useRef(0), px = useRef<number | null>(null), pdx = useRef(0)
  const vis = useInViewRef(track, { threshold: 0.5 })

  const go = useCallback((i: number) => {
    const t = track.current!, n = PROMOS.length
    i = (i + n) % n; piRef.current = i; setPi(i)
    const first = t.children[0] as HTMLElement
    const gap = parseFloat(getComputedStyle(t).columnGap) || 24
    off.current = (t.parentElement!.clientWidth - first.offsetWidth) / 2 - i * (first.offsetWidth + gap)
    t.style.transform = `translate3d(${off.current}px,0,0)`
  }, [])

  useEffect(() => registerLayout(() => go(piRef.current)), [go])
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (px.current === null) return
      pdx.current = e.clientX - px.current
      if (Math.abs(pdx.current) > 6) { track.current!.classList.add('drag'); track.current!.style.transform = `translate3d(${off.current + pdx.current}px,0,0)` }
    }
    const up = () => {
      if (px.current === null) return
      px.current = null; track.current!.classList.remove('drag')
      if (pdx.current < -60) go(piRef.current + 1); else if (pdx.current > 60) go(piRef.current - 1); else go(piRef.current)
    }
    addEventListener('pointermove', move); addEventListener('pointerup', up)
    return () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up) }
  }, [go])
  useInterval(() => { if (vis.current && px.current === null && !document.hidden) go(piRef.current + 1) }, RM || NOAUTO ? null : 5000)

  return (
    <section className="promos" id="promos" aria-roledescription="carrusel" aria-label="Promociones">
      <div className="promo-vp">
        <div
          className="promo-track"
          ref={track}
          onPointerDown={e => { if (e.button) return; px.current = e.clientX; pdx.current = 0 }}
          onClickCapture={e => { if (Math.abs(pdx.current) > 6) { e.preventDefault(); e.stopPropagation() } }}
        >
          {PROMOS.map((p, i) => (
            <article key={p.h} className={'poster' + (i === pi ? ' on' : '')} aria-label={`${p.scr}: ${p.h} ${p.h2}`}>
              <span className="stripe" />
              <PosterArt i={i} />
              <div className="p-txt">
                <span className="brand">{p.brand}</span><span className="scr">{p.scr}</span>
                <h3>{p.h}</h3><span className="sub2">{p.h2}</span><p>{p.p}</p>
                <a className="btn btn-y sm" href="#reserva" draggable={false}>Pedir ahora · {p.price} <Ic /></a>
              </div>
            </article>
          ))}
        </div>
      </div>
      <div className="promo-ctl">
        <button className="arw" type="button" aria-label="Promoción anterior" onClick={() => go(pi - 1)}><ILeft /></button>
        <div className="dots">
          {PROMOS.map((_, i) => <button key={i} type="button" aria-label={`Promoción ${i + 1}`} aria-current={i === pi ? 'true' : undefined} className={i === pi ? 'on' : undefined} onClick={() => go(i)} />)}
        </div>
        <button className="arw" type="button" aria-label="Promoción siguiente" onClick={() => go(pi + 1)}><IRight /></button>
      </div>
    </section>
  )
}
