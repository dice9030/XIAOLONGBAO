import { useEffect, useRef, useState } from 'react'
import { CATS, D, type DishKey } from '../data/menu'
import { TPOS, useOrder } from '../context/OrderContext'
import { useCountUp } from '../hooks/useCountUp'
import { useGoReserve } from '../hooks/useGoReserve'
import { EASE, fmt, img, RM } from '../lib/env'
import { Dish, useImgState } from './Media'
import { IArrow, Ic, IMinus, IPlus } from './Icons'
import { Reveal } from './Reveal'

/* 3. Arma tu mesa: bandeja de madera (hasta 7 platos), carta por categorías y resumen con total. */
function TrayDish({ k, i, q, hide, pop }: { k: DishKey; i: number; q: number; hide: boolean; pop: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!pop || RM) return
    ref.current?.querySelector('.dish')?.animate([{ transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 350, easing: EASE })
  }, [pop])
  return (
    <div ref={ref} className={'tdish' + (hide ? ' hide' : '')} style={{ left: TPOS[i][0] + '%', top: TPOS[i][1] + '%' }}>
      <Dish k={k} size="s" />
      <span className="q" style={{ display: q > 1 ? undefined : 'none' }}>×{q}</span>
    </div>
  )
}

export function Mesa() {
  const o = useOrder()
  const goReserve = useGoReserve()
  const tot = useCountUp(o.total)
  const [flash, setFlash] = useState<DishKey | null>(null)
  const rowsRef = useRef<HTMLUListElement>(null)
  const mesaT = useRef<HTMLDivElement>(null)
  const [mbar, setMbar] = useState(false)
  const trayImg = useImgState()
  const firstCat = useRef(true)

  /* entrada escalonada de las filas al cambiar de categoría */
  useEffect(() => {
    if (firstCat.current) { firstCat.current = false; return }
    if (RM || !rowsRef.current) return
    ;[...rowsRef.current.children].forEach((r, i) => r.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: i * 60, easing: EASE, fill: 'backwards' }))
  }, [o.cat])

  /* barra de total en móvil mientras se ve la carta */
  useEffect(() => {
    const io = new IntersectionObserver(es => setMbar(es[0].isIntersecting), { rootMargin: '-20% 0px -10% 0px' })
    if (mesaT.current) io.observe(mesaT.current)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!flash) return
    const t = setTimeout(() => setFlash(null), 600)
    return () => clearTimeout(t)
  }, [flash])

  const qOf = (k: DishKey) => o.lines.find(l => l.k === k)?.q || 0
  const keys = (Object.keys(D) as DishKey[]).filter(k => D[k].cat === o.cat)

  return (
    <section className="mesa" id="mesa" aria-labelledby="mesaT">
      <div className="wrap mesa-grid">
        <Reveal className="tray-col">
          <div className={'tray fb' + trayImg.wrap} ref={o.trayEl}>
            <img src={img('tray-wood')} alt="" loading="lazy" width={1400} height={900} className={trayImg.img} {...trayImg.on} />
            <div className="tray-in">
              {o.tray.map((k, i) => i < TPOS.length && (
                <TrayDish key={k} k={k} i={i} q={qOf(k)} hide={o.hidden.has(k) || o.leaving.has(k)} pop={o.pops[k] || 0} />
              ))}
            </div>
            <p className="tray-empty" style={{ opacity: o.lines.length ? 0 : 1 }}>Tu mesa está vacía.<br />Añade platos con +</p>
          </div>
        </Reveal>
        <div className="mesa-t" ref={mesaT}>
          <Reveal as="h2" className="h2" id="mesaT">Arma tu<br />propia mesa</Reveal>
          <Reveal className="chips" role="tablist" aria-label="Categorías">
            {CATS.map(([k, l]) => (
              <button key={k} type="button" className={'chip' + (k === o.cat ? ' on' : '')} role="tab" aria-selected={k === o.cat} onClick={() => o.setCat(k)}>{l}</button>
            ))}
          </Reveal>
          <ul className="rows" ref={rowsRef} aria-live="polite">
            {keys.map(k => (
              <li key={o.cat + k} className={'row' + (flash === k ? ' flash' : '')}>
                <Dish k={k} size="s" />
                <div className="row-t"><h3>{D[k].n}</h3><p>{D[k].d}</p></div>
                <span className="p">{fmt(D[k].p)}</span>
                <button
                  type="button"
                  className="add"
                  aria-label={'Añadir ' + D[k].n}
                  onClick={e => { const r = e.currentTarget.closest('.row')!; o.add(k, r.querySelector<HTMLElement>('.dish')); setFlash(null); requestAnimationFrame(() => setFlash(k)) }}
                ><IPlus /></button>
              </li>
            ))}
          </ul>
        </div>
        <Reveal as="aside" className="order" aria-labelledby="ordT">
          <div className="order-h"><h3 id="ordT">Tu mesa</h3><span>{o.count} {o.count === 1 ? 'plato' : 'platos'}</span></div>
          <ul className="olist">
            {o.lines.length ? o.lines.map(({ k, q }) => (
              <li key={k} className="oline">
                <b>{D[k].n}</b>
                <span className="qb">
                  <button type="button" aria-label={'Quitar uno de ' + D[k].n} onClick={() => o.dec(k)}><IMinus /></button>
                  {q}
                  <button type="button" aria-label={'Añadir otro ' + D[k].n} onClick={() => o.add(k, null)}><IPlus /></button>
                </span>
                <span className="lp">{fmt(D[k].p * q)}</span>
              </li>
            )) : <li className="oempty">Aún no has añadido platos.</li>}
          </ul>
          <div className="order-f">
            <div className="tot"><span>Total</span><b>{fmt(tot)}</b></div>
            <a className="btn btn-y" href="#reserva" onClick={goReserve}>Pedir con mi reserva <Ic /></a>
          </div>
        </Reveal>
      </div>
      <div className={'mbar' + (mbar ? ' on' : '')} aria-hidden={!mbar}>
        <div><small>Total</small><b>{fmt(tot)}</b></div>
        <a className="btn" href="#reserva" tabIndex={mbar ? 0 : -1} onClick={goReserve}>Pedir con mi reserva <span className="ic"><IArrow /></span></a>
      </div>
    </section>
  )
}
