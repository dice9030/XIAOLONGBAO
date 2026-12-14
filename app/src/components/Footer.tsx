import { CONTACT, WA } from '../data/site'
import { useUI } from '../context/UIContext'
import { IExt } from './Icons'
import { Logo } from './Logo'
import { Reveal } from './Reveal'

/* 12. Footer: brindis final, columnas de enlaces, dirección y horario. */
export function Footer() {
  const { setPlan } = useUI()
  return (
    <footer className="foot" id="contacto">
      <div className="wrap">
        <Reveal className="foot-panel">
          <div className="foot-top">
            <h2>Levantemos<br />una <em>copa</em> juntos.</h2>
            <div className="foot-logo" role="img" aria-label="Wok & Fuego"><Logo id="ft" /></div>
          </div>
          <div className="foot-cols">
            <div><h3>Explora</h3><ul><li><a href="#carta">La carta</a></li><li><a href="#cocteles">Cócteles</a></li><li><a href="#promos">Promociones</a></li></ul></div>
            <div><h3>Reservas</h3><ul>
              <li><a href="#reserva">Reservar mesa</a></li>
              <li><a href="#" onClick={e => { e.preventDefault(); setPlan(true) }}>Sala en 3D</a></li>
              <li><a href={WA} target="_blank" rel="noopener">WhatsApp <IExt /></a></li>
            </ul></div>
            <div><h3>Encuéntranos</h3><ul>
              <li>{CONTACT.address}</li><li>{CONTACT.city}</li>
              <li><a href={'mailto:' + CONTACT.email}>{CONTACT.email}</a></li>
              <li>{CONTACT.phone} · <a href={CONTACT.instagram}>Instagram <IExt /></a></li>
            </ul></div>
            <div><h3>Horario</h3><ul>{CONTACT.hours.map(h => <li key={h}>{h}</li>)}</ul></div>
          </div>
          <div className="foot-bot"><span>© 2026 Wok &amp; Fuego · Bar y Cocina. Todos los derechos reservados.</span><strong>TOMAR BEBIDAS ALCOHÓLICAS EN EXCESO ES DAÑINO</strong></div>
        </Reveal>
      </div>
    </footer>
  )
}
