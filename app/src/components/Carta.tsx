import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { BOOK, BOOK_DOT_LABELS, BOOK_DOTS, CHEF, type Chapter } from '../data/carta'
import { clamp, eio, fmt, lerp, mob, RM } from '../lib/env'
import { registerLayout, registerScroll } from '../lib/layout'
import { FxCanvas } from './FxCanvas'
import { Ic, ILeft, IRight } from './Icons'
import { Logo } from './Logo'
import { DishImg, Photo } from './Media'

/* 6. La carta: libro 3D pinneado. Cada hoja gira con el scroll (rotateY + sombra);
   en escritorio doble página (6 hojas), en móvil página simple (11 hojas). */
type Mode = 'd' | 'm'
const nLeaves = (m: Mode) => (m === 'd' ? BOOK.length + 1 : BOOK.length * 2 + 1)

const PCover = () => (
  <div className="pg pg-cover"><span className="cn">菜单</span><h3>La carta</h3><div className="lg"><Logo id="bk" /></div></div>
)
function PArt({ b }: { b: Chapter }) {
  const a = b.art
  return (
    <div className={'pg pg-art' + ('fx' in a ? ' fire' : '')}>
      {'fx' in a ? <FxCanvas type="flame" n={170} /> : a.photo ? <Photo name={a.img} alt={b.cap} c={a.c} /> : <DishImg file={a.img} c={a.c} alt={b.cap} />}
      <div className="cap"><small>{b.cn}</small><h3>{b.t}</h3><p>{b.cap}</p></div>
    </div>
  )
}
const PList = ({ b }: { b: Chapter }) => (
  <div className="pg pg-list">
    <span className="cn">{b.cn}</span><h3>{b.t}</h3><p className="lead">{b.lead}</p>
    <ul>{b.items.map(([n, d, p]) => <li key={n}><b>{n}</b><span>{fmt(p)}</span><small>{d}</small></li>)}</ul>
    <span className="stamp">Wok &amp; Fuego</span>
  </div>
)
const PEnd = () => (
  <div className="pg pg-end">
    <span className="cn">谢谢</span>
    <p>Gracias por leer. La degustación del chef recorre toda la carta en 7 pasos.</p>
    <a className="btn btn-r sm" href="#reserva">Reservar <Ic /></a>
  </div>
)

function leavesFor(m: Mode): [ReactNode, ReactNode][] {
  if (m === 'd') {
    const L: [ReactNode, ReactNode][] = [[<PCover />, <PArt b={BOOK[0]} />]]
    BOOK.forEach((b, i) => L.push([<PList b={b} />, i < BOOK.length - 1 ? <PArt b={BOOK[i + 1]} /> : <PArt b={CHEF} />]))
    return L
  }
  const L: [ReactNode, ReactNode][] = [[<PCover />, null]]
  BOOK.forEach(b => { L.push([<PArt b={b} />, null]); L.push([<PList b={b} />, null]) })
  return L
}

export function Carta() {
  const [mode, setMode] = useState<Mode>(() => (mob() ? 'm' : 'd'))
  const [dot, setDot] = useState(0)
  const sec = useRef<HTMLElement>(null), bookIn = useRef<HTMLDivElement>(null)
  const leaves = useRef<(HTMLDivElement | null)[]>([])
  const st = useRef({ mode, bf: 0, top: 0, h: 0 })
  st.current.mode = mode
  const NL = nLeaves(mode)

  const dotF = useCallback((i: number, m: Mode) => (m === 'd' ? i : i === 0 ? 0 : i === 6 ? nLeaves(m) : 2 * i - 1), [])
  const apply = useCallback((f: number) => {
    const m = st.current.mode, isM = m === 'm'
    leaves.current.forEach((lf, i) => {
      if (!lf) return
      const t = clamp(f - i, 0, 1), e = eio(t)
      lf.style.transform = `rotateY(${-180 * e}deg)`
      lf.style.zIndex = String(t >= 0.5 ? 200 + i : 100 - i)
      lf.style.setProperty('--s', (Math.sin(Math.PI * e) * 0.9).toFixed(3))
      lf.style.opacity = isM ? String(t < 0.5 ? 1 : clamp(1 - (t - 0.5) * 2.2, 0, 1)) : ''
      lf.style.visibility = isM && t >= 1 ? 'hidden' : ''
    })
    if (bookIn.current) bookIn.current.style.transform = isM ? '' : `translateX(${lerp(-25, 0, eio(clamp(f, 0, 1)))}%)`
    let best = 0, bd = 1e9
    for (let i = 0; i < 7; i++) { const d = Math.abs(dotF(i, m) - f); if (d < bd) { bd = d; best = i } }
    setDot(best)
  }, [dotF])

  useEffect(() => {
    const s = st.current
    const layout = () => {
      const m: Mode = mob() ? 'm' : 'd'
      if (m !== s.mode) { s.mode = m; setMode(m) }
      const el = sec.current!
      if (RM) { el.style.height = ''; return }
      const per = innerHeight * (m === 'm' ? 0.42 : 0.55)
      el.style.height = innerHeight + nLeaves(m) * per + 'px'
      s.top = el.getBoundingClientRect().top + scrollY; s.h = el.offsetHeight
    }
    const scroll = () => {
      if (RM) return
      const p = clamp((scrollY - s.top) / (s.h - innerHeight), 0, 1)
      s.bf = p * nLeaves(s.mode); apply(s.bf)
    }
    const u1 = registerLayout(layout), u2 = registerScroll(scroll)
    return () => { u1(); u2() }
  }, [apply])

  /* al reconstruir las hojas (cambio escritorio/móvil) se reaplica el giro */
  useEffect(() => { st.current.bf = clamp(st.current.bf, 0, NL); apply(st.current.bf) }, [mode, NL, apply])

  const go = (f: number) => {
    const s = st.current, n = nLeaves(s.mode)
    f = clamp(f, 0, n)
    if (RM) { s.bf = f; apply(f); return }
    scrollTo({ top: s.top + (f / n) * (s.h - innerHeight) + 1, behavior: 'smooth' })
  }
  const L = leavesFor(mode)

  return (
    <section className="carta" id="carta" aria-labelledby="cartaT" ref={sec}>
      <div className="carta-pin">
        <div className="ghost" aria-hidden="true">菜单</div>
        <header className="carta-h">
          <span className="kicker">La carta</span>
          <h2 className="h2" id="cartaT">Abre el <span className="y">libro</span></h2>
        </header>
        <div className="book">
          <div className="book-shadow" />
          <div className="book-in" ref={bookIn}>
            <div className="base"><div className="face"><PEnd /></div></div>
            {L.map((l, i) => (
              <div key={mode + i} className="leaf" ref={el => { leaves.current[i] = el }} style={{ '--s': 0 } as CSSProperties}>
                <div className="face front">{l[0]}<i className="shade" /></div>
                <div className="face back">{l[1]}<i className="shade" /></div>
              </div>
            ))}
          </div>
          <span className="ribbon" aria-hidden="true" />
        </div>
        <div className="book-ctl">
          <div className="bk-nav">
            <button className="arw" type="button" aria-label="Página anterior" onClick={() => go(Math.round(st.current.bf) - 1)}><ILeft /></button>
            <div className="bk-dots">
              {BOOK_DOTS.map((c, i) => (
                <button key={c} type="button" className={i === dot ? 'on' : undefined} aria-label={'Ir a ' + BOOK_DOT_LABELS[i]} aria-current={i === dot ? 'page' : undefined} onClick={() => go(dotF(i, st.current.mode))}>{c}</button>
              ))}
            </div>
            <button className="arw" type="button" aria-label="Página siguiente" onClick={() => go(Math.round(st.current.bf) + 1)}><IRight /></button>
          </div>
          <a className="btn btn-r" href="#reserva">Reservar la degustación <Ic /></a>
        </div>
      </div>
    </section>
  )
}
