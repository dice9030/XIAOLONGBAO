import { useRef, useState } from 'react'
import { D, PACKS } from '../data/menu'
import { ACC } from '../data/site'
import { useOrder } from '../context/OrderContext'
import { useUI } from '../context/UIContext'
import { useInViewRef } from '../hooks/useInView'
import { useInterval } from '../hooks/useInterval'
import { fmt, mob, NOAUTO, RM } from '../lib/env'
import { FxCanvas } from './FxCanvas'
import { IPlus } from './Icons'
import { Dish, Photo } from './Media'
import { Reveal } from './Reveal'

/* 5. Ambiente: packs para la reserva + acordeón de fotos (hover en escritorio, autoplay 3.6 s). */
export function Ambiente() {
  const { add, totalOf } = useOrder()
  const { toast } = useUI()
  const [acc, setAcc] = useState(3)
  const hover = useRef(false)
  const accRef = useRef<HTMLDivElement>(null)
  const vis = useInViewRef(accRef, { threshold: 0.4 })
  useInterval(() => { if (vis.current && !hover.current && !document.hidden) setAcc(a => (a + 1) % ACC.length) }, RM || NOAUTO ? null : 3600)

  return (
    <section className="amb" id="ambiente" aria-labelledby="ambT">
      <div className="wrap">
        <ul className="packs">
          {PACKS.map((k, i) => {
            const d = D[k]
            return (
              <Reveal as="li" key={k} className="pack" delay={i * 80}>
                <div className="pack-img"><span className="badge">{d.badge}</span><Dish k={k} size="s" /></div>
                <div className="pack-b">
                  <h3>{d.n}</h3><small>{d.d}</small>
                  <div className="pp"><b>{fmt(d.p)}</b><s>{fmt(d.old!)}</s></div>
                  <button type="button" className="btn sm" onClick={() => { add(k, null); toast(`${d.n} añadido a tu mesa · Total ${fmt(totalOf())}`) }}>
                    Añadir a mi reserva <span className="ic"><IPlus /></span>
                  </button>
                </div>
              </Reveal>
            )
          })}
        </ul>
        <Reveal as="header" className="amb-h">
          <span className="kicker">Comida y tragos</span>
          <h2 className="h2" id="ambT">Cenar en Wok &amp; Fuego</h2>
          <p>Una carta concisa: platos honestos, ingredientes limpios y un fuego que se controla con cuidado.</p>
        </Reveal>
        <Reveal className="acc" ref={accRef} onPointerEnter={e => { if (e.pointerType === 'mouse') hover.current = true }} onPointerLeave={() => { hover.current = false }}>
          {ACC.map((a, j) => (
            <button
              key={a.t}
              type="button"
              className={'acc-i' + (j === acc ? ' on' : '') + (a.fx ? ' acc-flame' : '')}
              aria-expanded={j === acc}
              aria-label={a.t}
              onPointerEnter={e => { if (e.pointerType === 'mouse' && !mob()) setAcc(j) }}
              onClick={() => setAcc(j)}
              onFocus={() => setAcc(j)}
            >
              {a.fx ? <FxCanvas type="flame" n={150} /> : <Photo name={a.img!} alt={`${a.t}: ${a.s}`} c={a.c} />}
              <span className="acc-v" aria-hidden="true">{a.t}</span>
              <span className="acc-cap"><b>{a.t}</b><span>{a.s}</span></span>
            </button>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
