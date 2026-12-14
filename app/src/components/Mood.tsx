import { MOOD } from '../data/promos'
import { IArrow } from './Icons'
import { Photo } from './Media'
import { Reveal } from './Reveal'

/* 10. "Cada noche tiene su mood": tarjetas de la semana en la barra. */
export function Mood() {
  return (
    <section className="mood" id="mood" aria-labelledby="moodT">
      <div className="wrap">
        <Reveal className="mood-panel">
          <div className="mood-h"><span className="kicker">En la barra esta semana</span><h2 id="moodT">Cada noche tiene su mood.</h2></div>
          <ul className="mcards">
            {MOOD.map((m, i) => (
              <Reveal as="li" key={m.t} className="mc" delay={i * 80}>
                <Photo name={m.img + '-s'} alt={m.t} c={m.c} w={480} h={m.img.startsWith('ambient') ? 747 : 480} />
                <span className="tag">{m.tag}</span>
                <div className="mc-b">
                  <div><h3>{m.t}</h3><p>{m.s}</p></div>
                  <a className="go" href="#reserva" aria-label={'Reservar: ' + m.t}><IArrow /></a>
                </div>
              </Reveal>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
