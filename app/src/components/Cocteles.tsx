import { useEffect, useRef, useState } from 'react'
import { COCKTAILS, RIBBON, WORDS } from '../data/cocktails'
import { clamp, fmt, pad2, RM } from '../lib/env'
import { registerLayout, registerScroll } from '../lib/layout'
import { MqTrack } from './Marquee'
import { Photo } from './Media'

/* 8. Cócteles: sección pinneada cuyo carrusel inclinado avanza con el scroll vertical,
   cinta girada y titular con máquina de escribir. */
function Typewriter() {
  const [w, setW] = useState(WORDS[0])
  useEffect(() => {
    if (RM) return
    let alive = true, t = 0
    const sl = (ms: number) => new Promise<void>(r => { t = window.setTimeout(r, ms) })
    ;(async () => {
      let i = 0, cur = WORDS[0]
      while (alive) {
        await sl(1200)
        for (let j = cur.length; j >= 0 && alive; j--) { setW(cur.slice(0, j)); await sl(40) }
        i = (i + 1) % WORDS.length; cur = WORDS[i]
        for (let j = 1; j <= cur.length && alive; j++) { setW(cur.slice(0, j)); await sl(40) }
      }
    })()
    return () => { alive = false; clearTimeout(t) }
  }, [])
  return <span className="tw" aria-hidden="true">{w}</span>
}

export function Cocteles() {
  const sec = useRef<HTMLElement>(null), track = useRef<HTMLUListElement>(null), prog = useRef<HTMLElement>(null)
  const [num, setNum] = useState(1)
  useEffect(() => {
    const s = { top: 0, h: 0, dist: 0 }
    const layout = () => {
      const el = sec.current!
      if (RM) { el.style.height = ''; return }
      s.dist = Math.max(0, track.current!.scrollWidth - innerWidth)
      el.style.height = innerHeight + s.dist + innerHeight * 0.25 + 'px'
      s.top = el.getBoundingClientRect().top + scrollY; s.h = el.offsetHeight
    }
    const scroll = () => {
      if (RM) return
      const p = clamp((scrollY - s.top) / (s.h - innerHeight), 0, 1)
      track.current!.style.transform = `translate3d(${-p * s.dist}px,0,0)`
      prog.current!.style.transform = `scaleX(${p})`
      setNum(Math.min(COCKTAILS.length, 1 + Math.round(p * (COCKTAILS.length - 1))))
    }
    const u1 = registerLayout(layout), u2 = registerScroll(scroll)
    return () => { u1(); u2() }
  }, [])

  return (
    <section className="ctl" id="cocteles" aria-labelledby="ctlT" ref={sec}>
      <div className="ctl-pin">
        <div className="ribbon-t" aria-hidden="true"><MqTrack items={RIBBON} /></div>
        <div className="ctl-h">
          <span className="kicker">El bar de cócteles de la ciudad</span>
          <h2 id="ctlT" aria-label="Demasiado delicioso"><Typewriter /><br /><span aria-hidden="true">delicioso.</span></h2>
        </div>
        <div className="track-wrap" style={RM ? { overflowX: 'auto' } : undefined}>
          <ul className="track" ref={track} style={RM ? { width: 'max-content' } : undefined}>
            {COCKTAILS.map(([n, d, p, c], i) => (
              <li key={n} className="ck">
                <Photo name={'cocktail-' + (i + 1)} alt={'Cóctel ' + n} c={c} w={800} h={1100} />
                <span className="num">{pad2(i + 1)}</span>
                <span className="cp">{fmt(p)}</span>
                <div className="nm"><h3>{n}</h3><p>{d}</p></div>
              </li>
            ))}
          </ul>
        </div>
        <div className="ctl-foot"><span className="count"><b>{pad2(num)}</b> / {pad2(COCKTAILS.length)}</span><div className="prog"><i ref={prog} /></div></div>
      </div>
    </section>
  )
}
