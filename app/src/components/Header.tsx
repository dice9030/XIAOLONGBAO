import { useEffect, useRef } from 'react'
import { MNAV, NAV } from '../data/site'
import { useUI } from '../context/UIContext'
import { Ic } from './Icons'
import { Logo } from './Logo'

/* 1. Header en píldora + menú móvil a pantalla completa (clip-path circular). */
export function Header({ nav }: { nav: string | undefined }) {
  const { menuOpen, setMenu, setPlan } = useUI()
  const burger = useRef<HTMLButtonElement>(null)
  const firstLink = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    document.body.classList.add('lock')
    const t = setTimeout(() => firstLink.current?.focus(), 300)
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMenu(false); burger.current?.focus() } }
    addEventListener('keydown', onKey)
    return () => { clearTimeout(t); removeEventListener('keydown', onKey); document.body.classList.remove('lock') }
  }, [menuOpen, setMenu])

  const openPlan = () => { setMenu(false); setPlan(true) }
  return (
    <>
      <header className="hdr">
        <div className="hdr-in">
          <a href="#inicio" className="hdr-logo" aria-label="Wok & Fuego, ir al inicio"><Logo id="hd" /></a>
          <nav className="nav" aria-label="Principal">
            {NAV.map(([id, l]) => <a key={id} href={'#' + id} className={nav === id ? 'on' : undefined} aria-current={nav === id ? 'true' : undefined}>{l}</a>)}
          </nav>
          <div className="hdr-cta">
            <button className="btn btn-o" type="button" onClick={openPlan}>Sala en 3D</button>
            <a className="btn btn-y" href="#reserva">Reservar mesa <Ic /></a>
          </div>
          <button ref={burger} className="burger" type="button" aria-expanded={menuOpen} aria-controls="mnav" aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'} onClick={() => setMenu(!menuOpen)}>
            <span /><span /><span />
          </button>
        </div>
      </header>
      <div className={'mnav' + (menuOpen ? ' open' : '')} id="mnav" aria-hidden={!menuOpen} inert={!menuOpen}>
        <ol>
          {MNAV.map(([id, l], i) => (
            <li key={id}>
              <a ref={i === 0 ? firstLink : undefined} className="ml" href={'#' + id} style={{ transitionDelay: menuOpen ? 120 + i * 60 + 'ms' : '0ms' }} onClick={() => setMenu(false)}>{l}</a>
            </li>
          ))}
        </ol>
        <a className="btn btn-y" href="#reserva" onClick={() => setMenu(false)}>Reservar mesa <Ic /></a>
      </div>
    </>
  )
}
