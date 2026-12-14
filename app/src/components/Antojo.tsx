import { CRAVE, type Cat } from '../data/menu'
import { CRAVE_ICONS } from '../data/craveIcons'
import { useOrder } from '../context/OrderContext'
import { fmt, scrollToEl } from '../lib/env'
import { FxCanvas } from './FxCanvas'
import { Reveal } from './Reveal'

/* 4. Elige por antojo (9 accesos) + banda "Sabores limpios" con vapor y wok ilustrado. */
export function Antojo() {
  const { setCat } = useOrder()
  const pick = (t: string) => {
    if (t[0] === '#') { scrollToEl(t); return }
    setCat(t as Cat); scrollToEl('#mesa')
  }
  return (
    <section className="crave-sec" id="antojo" aria-labelledby="cvT">
      <div className="wrap">
        <Reveal as="h2" className="crave-h" id="cvT">Elige por <em>antojo</em></Reveal>
        <ul className="crave">
          {CRAVE.map(([n, t, p, ic], i) => (
            <Reveal as="li" key={n} delay={i * 80}>
              <button type="button" className="cv" onClick={() => pick(t)}>
                <span className="cv-ic"><svg viewBox="0 0 64 64" aria-hidden="true" dangerouslySetInnerHTML={{ __html: CRAVE_ICONS[ic] }} /></span>
                <b>{n}</b><small>desde {fmt(p)}</small>
              </button>
            </Reveal>
          ))}
        </ul>
        <Reveal className="band">
          <FxCanvas type="steam" n={22} spread={1.1} />
          <svg className="band-art" viewBox="0 0 520 300" aria-hidden="true">
            <defs>
              <linearGradient id="bw" x1="0" x2="1"><stop offset="0" stopColor="#1b1b1f" /><stop offset=".5" stopColor="#3a3d44" /><stop offset="1" stopColor="#121215" /></linearGradient>
              <radialGradient id="bf" cx=".5" cy="1" r=".8"><stop offset="0" stopColor="#FFC21A" /><stop offset=".4" stopColor="#FF5A1F" /><stop offset="1" stopColor="#B31140" stopOpacity="0" /></radialGradient>
            </defs>
            <ellipse cx="250" cy="250" rx="230" ry="70" fill="url(#bf)" opacity=".55" />
            <path d="M40 150 H460 Q450 262 250 268 Q50 262 40 150Z" fill="url(#bw)" />
            <path d="M40 150 H460" stroke="#6b707a" strokeWidth="6" strokeLinecap="round" />
            <path d="M460 156 L512 132" stroke="#2a2a2f" strokeWidth="14" strokeLinecap="round" />
            <path d="M120 120 Q170 40 260 88" stroke="#c9ccd2" strokeWidth="9" fill="none" strokeLinecap="round" />
            <path d="M250 84 l70 -60 l26 22 l-60 64z" fill="#d7dadf" />
          </svg>
          <h2 className="band-t"><span>Sabores limpios,</span><span className="y">fuego feroz,</span><span>ingredientes honestos</span></h2>
        </Reveal>
      </div>
    </section>
  )
}
