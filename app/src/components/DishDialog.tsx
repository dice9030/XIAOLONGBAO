import { useEffect, useRef } from 'react'
import { CATS, D, DETAIL, HERO, type DishKey } from '../data/menu'
import { useOrder } from '../context/OrderContext'
import { useUI } from '../context/UIContext'
import { scrollToEl } from '../lib/env'
import { Dish } from './Media'
import { IArrow, ILeft, IRight, IX } from './Icons'

/* Ficha de detalle de un plato (dialog modal) con URL propia: #plato/<clave>.
   - Clic en un plato del hero → abre la ficha y agrega la entrada al historial
     (el botón "atrás" del navegador o del celular la cierra).
   - Un enlace directo a .../#plato/mapo abre la ficha al cargar la página. */
const PREFIX = '#plato/'
const fromHash = (): DishKey | null => {
  const k = decodeURIComponent(location.hash.startsWith(PREFIX) ? location.hash.slice(PREFIX.length) : '')
  return k in D ? (k as DishKey) : null
}
const ORDER = HERO.map(h => h.k)

// eslint-disable-next-line react-refresh/only-export-components
export const dishHref = (k: DishKey) => PREFIX + k

export function DishDialog() {
  const { dish, setDish, toast } = useUI()
  const { add } = useOrder()
  const ref = useRef<HTMLDialogElement>(null)

  /* URL → estado (carga inicial, atrás/adelante, enlaces pegados) */
  useEffect(() => {
    const sync = () => setDish(fromHash())
    sync()
    addEventListener('popstate', sync)
    addEventListener('hashchange', sync)
    return () => { removeEventListener('popstate', sync); removeEventListener('hashchange', sync) }
  }, [setDish])

  /* estado → dialog */
  useEffect(() => {
    const d = ref.current!
    if (dish && !d.open) d.showModal()
    if (!dish && d.open) d.close()
  }, [dish])

  const close = () => {
    if (!fromHash()) { setDish(null); return }
    if ((history.state as { dd?: boolean } | null)?.dd) history.back()
    else { history.replaceState(null, '', location.pathname + location.search); setDish(null) }
  }
  const goTo = (k: DishKey) => { history.replaceState(history.state, '', PREFIX + k); setDish(k) }

  const k = dish
  const d = k ? D[k] : null
  const det = k ? DETAIL[k] : undefined
  const hero = k ? HERO.find(h => h.k === k) : undefined
  const cat = d?.cat ? CATS.find(c => c[0] === d.cat)?.[1] : undefined
  const idx = k ? ORDER.indexOf(k) : -1
  const step = (dir: number) => goTo(ORDER[(idx + dir + ORDER.length) % ORDER.length])

  return (
    <dialog
      className="dd"
      ref={ref}
      aria-labelledby="ddT"
      onCancel={e => { e.preventDefault(); close() }}
      onClick={e => { if (e.target === ref.current) close() }}
    >
      {k && d && (
        <div className="dd-in" key={k}>
          <button className="arw dd-x" type="button" aria-label="Cerrar detalle" onClick={close}><IX /></button>
          <div className="dd-pic">
            <div className="dd-disc" aria-hidden="true" />
            <Dish k={k} alt={d.n} loading="eager" className="dd-dish" />
            {idx >= 0 && (
              <div className="dd-nav">
                <button className="arw" type="button" aria-label="Plato anterior" onClick={() => step(-1)}><ILeft /></button>
                <span className="count"><b>{String(idx + 1).padStart(2, '0')}</b> / {String(ORDER.length).padStart(2, '0')}</span>
                <button className="arw" type="button" aria-label="Plato siguiente" onClick={() => step(1)}><IRight /></button>
              </div>
            )}
          </div>
          <div className="dd-txt">
            <p className="eyebrow">{cat ?? 'Wok & Fuego'}{det?.tags?.map(t => <span key={t}> · {t}</span>)}</p>
            <h3 id="ddT" className="dd-h">{hero ? <>{hero.l1} <em>{hero.l2}</em></> : d.n}</h3>
            <p className="dd-desc">{hero?.d ?? d.d}</p>
            {det && (
              <>
                <ul className="dd-chips" aria-label="Datos del plato">
                  <li><small>Porción</small>{det.porcion}</li>
                  <li><small>Listo en</small>{det.tiempo}</li>
                  <li><small>Picante</small><span className="dd-pica" aria-label={`${det.pica} de 3`}>{[1, 2, 3].map(n => <i key={n} className={n <= det.pica ? 'on' : undefined} />)}</span></li>
                </ul>
                <h4 className="dd-sub">Ingredientes</h4>
                <ul className="dd-ing">{det.ing.map(x => <li key={x}>{x}</li>)}</ul>
                <p className="dd-nota">{det.nota}</p>
              </>
            )}
            <div className="dd-buy">
              <p className="price"><small>S/</small>{d.p}</p>
              <button
                className="btn btn-y"
                type="button"
                onClick={() => { add(k, null); toast(`${d.n} añadido a tu mesa`); close(); setTimeout(() => scrollToEl('#mesa'), 60) }}
              >
                Añadir a mi mesa <span className="ic"><IArrow /></span>
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  )
}

/** Abre la ficha agregando una entrada al historial (para que "atrás" la cierre). */
// eslint-disable-next-line react-refresh/only-export-components
export function useOpenDish() {
  const { setDish } = useUI()
  return (k: DishKey) => {
    if (fromHash()) history.replaceState(history.state, '', PREFIX + k)
    else history.pushState({ dd: true }, '', PREFIX + k)
    setDish(k)
  }
}
