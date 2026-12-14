import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { flushSync } from 'react-dom'
import { D, HERO } from '../data/menu'
import { useOrder } from '../context/OrderContext'
import { useUI } from '../context/UIContext'
import { useInViewRef } from '../hooks/useInView'
import { EASE, EASE_IO, img, mob, NOAUTO, pad2, RM, scrollToEl } from '../lib/env'
import { Dish, useImgState } from './Media'
import { FxCanvas } from './FxCanvas'
import { dishHref, useOpenDish } from './DishDialog'
import { IArrow, ILeft, IRight } from './Icons'

/* 2. Hero: disco giratorio con 5 platos (72° por paso), aro de texto que contra-gira,
   titular con máscara por línea, autoplay cada 2 s (pausa con hover / fuera de vista) y swipe. */
const N = HERO.length

export function Hero({ on }: { on: boolean }) {
  const { add } = useOrder()
  const { toast } = useUI()
  const openDish = useOpenDish()
  const [i, setI] = useState(0)
  const [hk, setHk] = useState(0)
  const hkRef = useRef(0), tok = useRef(0), hover = useRef(false), swipeX = useRef<number | null>(null)
  const t1 = useRef<HTMLSpanElement>(null), t2 = useRef<HTMLSpanElement>(null), desc = useRef<HTMLParagraphElement>(null), buy = useRef<HTMLDivElement>(null)
  const sec = useRef<HTMLElement>(null)
  const vis = useInViewRef(sec, { threshold: 0.25 })
  const bg = useImgState()

  const go = useCallback(async (dir: number) => {
    hkRef.current += dir
    setHk(hkRef.current)
    const ni = ((hkRef.current % N) + N) % N, my = ++tok.current
    if (RM) { setI(ni); return }
    const lines = [t1.current!, t2.current!], fade = [desc.current!, buy.current!]
    const outs = lines.map((el, j) => el.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-110%)' }], { duration: 500, easing: EASE_IO, delay: j * 60, fill: 'forwards' }))
    fade.forEach(el => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }))
    await Promise.all(outs.map(a => a.finished.catch(() => {})))
    if (my !== tok.current) return
    flushSync(() => setI(ni))
    lines.forEach((el, j) => el.animate([{ transform: 'translateY(110%)' }, { transform: 'translateY(0)' }], { duration: 600, easing: EASE, delay: j * 70, fill: 'forwards' }))
    fade.forEach(el => el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 150, easing: EASE, fill: 'forwards' }))
  }, [])

  /* autoplay: arranca al terminar la pantalla de carga; cada interacción lo reinicia */
  const [timerKey, setTimerKey] = useState(0)
  const restart = () => setTimerKey(k => k + 1)
  useEffect(() => {
    if (!on || RM || NOAUTO) return
    const id = setInterval(() => { if (vis.current && !hover.current && !document.hidden) go(1) }, 2000)
    return () => clearInterval(id)
  }, [on, timerKey, go, vis])

  /* Ajuste del titular: si un nombre de plato no entra en la columna (nombres largos o
     pantallas anchas), se reduce la letra lo justo para que no se corte. */
  const h1 = useRef<HTMLHeadingElement>(null)
  const fit = useCallback(() => {
    const el = h1.current
    if (!el) return
    el.style.fontSize = ''
    const lines = el.querySelectorAll<HTMLElement>('.ln')
    let k = 1
    lines.forEach(ln => { const sp = ln.firstElementChild as HTMLElement; if (sp && sp.scrollWidth > ln.clientWidth) k = Math.min(k, ln.clientWidth / sp.scrollWidth) })
    if (k < 1) el.style.fontSize = parseFloat(getComputedStyle(el).fontSize) * k * 0.98 + 'px'
  }, [])
  useLayoutEffect(fit, [i, fit])
  useEffect(() => {
    addEventListener('resize', fit)
    document.fonts.ready.then(fit)
    return () => removeEventListener('resize', fit)
  }, [fit])

  const h = HERO[i], d = D[h.k]
  const step = (dir: number) => { go(dir); restart() }
  const toDot = (j: number) => { let df = j - i; if (df > 2) df -= N; if (df < -2) df += N; if (df) go(df); restart() }

  return (
    <section
      ref={sec}
      className={'hero' + (on ? ' hero-in' : '')}
      id="inicio"
      aria-roledescription="carrusel"
      aria-label="Platos destacados"
      onPointerDown={e => { if ((e.target as Element).closest('a,button')) return; swipeX.current = e.clientX }}
      onPointerUp={e => { if (swipeX.current === null) return; const dx = e.clientX - swipeX.current; swipeX.current = null; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1) }}
      onPointerCancel={() => { swipeX.current = null }}
    >
      <div className="hero-txt" onPointerEnter={e => { if (e.pointerType === 'mouse') hover.current = true }} onPointerLeave={() => { hover.current = false }}>
        <p className="eyebrow">Wok &amp; Fuego · Cocina china de autor en Lima</p>
        <h1 className="h1" aria-live="polite" ref={h1}>
          <span className="ln"><span className="l1" ref={t1}>{h.l1}</span></span>
          <span className="ln"><span className="l2" ref={t2}>{h.l2}</span></span>
        </h1>
        <p className="hero-desc" ref={desc}>{h.d}</p>
        <div className="hero-buy" ref={buy}>
          <p className="price"><small>S/</small>{d.p}</p>
          <a
            className="btn btn-w"
            href="#mesa"
            onClick={e => {
              if (mob()) return
              e.preventDefault(); add(h.k, null); scrollToEl('#mesa'); toast(`${d.n} añadido a tu mesa`)
            }}
          >
            <span className="desk-only">Pedir ahora</span><span className="mob-only">Ver la carta</span> <span className="ic"><IArrow /></span>
          </a>
        </div>
        <div className="hero-ctl">
          <div className="dots" role="tablist" aria-label="Elegir plato">
            {HERO.map((x, j) => <button key={x.k} type="button" role="tab" aria-label={D[x.k].n} aria-selected={j === i} className={j === i ? 'on' : undefined} onClick={() => toDot(j)} />)}
          </div>
          <span className="count" aria-hidden="true"><b>{pad2(i + 1)}</b> / {pad2(N)}</span>
          <div className="flex gap-2">
            <button className="arw" type="button" aria-label="Plato anterior" onClick={() => step(-1)}><ILeft /></button>
            <button className="arw" type="button" aria-label="Plato siguiente" onClick={() => step(1)}><IRight /></button>
          </div>
        </div>
      </div>
      <div className="disc-wrap" onPointerEnter={e => { if (e.pointerType === 'mouse') hover.current = true }} onPointerLeave={() => { hover.current = false }}>
        <div className="disc" style={{ transform: `rotate(${-hk * 72}deg)` }}>
          <div className={'disc-bg fb' + bg.wrap}>
            <img src={img('disc-bg')} alt="" fetchPriority="high" width={1200} height={1200} className={bg.img} {...bg.on} />
          </div>
          <div>
            {HERO.map((x, j) => (
              <div key={x.k} className="slot" style={{ '--a': `calc(var(--slot) + ${j * 72}deg)`, '--i': j } as CSSProperties}>
                <a
                  className="slot-a"
                  href={dishHref(x.k)}
                  aria-label={`Ver detalle: ${D[x.k].n}`}
                  onClick={e => { e.preventDefault(); openDish(x.k); restart() }}
                >
                  <Dish k={x.k} alt="" priority={j === 0} loading="eager" />
                  <span className="slot-tip" aria-hidden="true">Ver plato</span>
                </a>
              </div>
            ))}
          </div>
        </div>
        <svg className="disc-ring" viewBox="0 0 1000 1000" aria-hidden="true" style={{ transform: `rotate(${hk * 24}deg)` }}>
          <defs><path id="ringP" d="M500,500 m-452,0 a452,452 0 1,1 904,0 a452,452 0 1,1 -904,0" /></defs>
          <text><textPath href="#ringP">Wok hei · Fuego y humo · Al vapor · Hecho a mano · Desde Lima · Wok hei · Fuego y humo · Al vapor · Hecho a mano ·</textPath></text>
        </svg>
        <FxCanvas type="steam" n={22} className="fx hero-steam" />
      </div>
      <p className="hero-scroll" aria-hidden="true">Desliza para explorar</p>
    </section>
  )
}
