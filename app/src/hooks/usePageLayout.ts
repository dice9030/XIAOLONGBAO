import { useEffect } from 'react'
import { clamp, P } from '../lib/env'
import { runLayout, runScroll } from '../lib/layout'

/** Layout de las secciones pinneadas: al montar, al cargar fuentes y al redimensionar;
    scroll en un único rAF. Tras las fuentes aplica ?section=<id>&at=<0..1>. */
export function usePageLayout() {
  useEffect(() => {
    let ticking = false, rT = 0, alive = true
    const onScroll = () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; runScroll() }) }
    const onResize = () => { clearTimeout(rT); rT = window.setTimeout(runLayout, 150) }
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onResize)
    runLayout()
    document.fonts.ready.then(() => {
      if (!alive) return
      runLayout()
      const id = P.get('section'), el = id && document.getElementById(id)
      if (!el) return
      const at = clamp(parseFloat(P.get('at') || '0') || 0, 0, 1)
      let y = el.getBoundingClientRect().top + scrollY
      if (at) y += at * Math.max(0, el.offsetHeight - innerHeight)
      scrollTo(0, Math.round(y)); runScroll()
    })
    return () => { alive = false; removeEventListener('scroll', onScroll); removeEventListener('resize', onResize); clearTimeout(rT) }
  }, [])
}
