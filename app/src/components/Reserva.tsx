import { useEffect, useRef, useState, type FormEvent } from 'react'
import { D } from '../data/menu'
import { MAX_GUESTS, TIMES, WA, ZONES, zoneName } from '../data/site'
import { useOrder } from '../context/OrderContext'
import { longD, resCode, useRes, wd } from '../context/ResContext'
import { useUI } from '../context/UIContext'
import { EASE, fmt, RM } from '../lib/env'
import { Ic, IMinus, IPlus, IWa } from './Icons'
import { Photo } from './Media'
import { Reveal } from './Reveal'

/* 7. Reserva: ticket en vivo con QR, fecha/hora/zona/personas, validación y WhatsApp. */
function Flip({ v }: { v: string }) {
  const ref = useRef<HTMLElement>(null), first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    if (!RM) ref.current?.animate([{ transform: 'rotateX(90deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: EASE })
  }, [v])
  return <b ref={ref}>{v}</b>
}

function Qr({ seed }: { seed: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current!, x = cv.getContext('2d')!, n = 21, s = cv.width / n
    let r = seed
    const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647
    x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = '#1A1A1A'
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const f = (i < 8 && j < 8) || (i > 12 && j < 8) || (i < 8 && j > 12)
      if (!f && rnd() > 0.52) x.fillRect(i * s, j * s, s + 0.3, s + 0.3)
    }
    ;[[0, 0], [14, 0], [0, 14]].forEach(([a, b]) => {
      x.fillRect(a * s, b * s, 7 * s, 7 * s); x.fillStyle = '#fff'; x.fillRect((a + 1) * s, (b + 1) * s, 5 * s, 5 * s)
      x.fillStyle = '#B31140'; x.fillRect((a + 2) * s, (b + 2) * s, 3 * s, 3 * s); x.fillStyle = '#1A1A1A'
    })
  }, [seed])
  return <canvas ref={ref} width={86} height={86} aria-label="Código QR de la reserva" role="img" />
}

export function Reserva() {
  const { rs, set, days, preoRef } = useRes()
  const { lines, total } = useOrder()
  const { setPlan } = useUI()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [eName, setEName] = useState<string | null>(null)
  const [ePhone, setEPhone] = useState<string | null>(null)
  const [done, setDone] = useState<null | { name: string; code: string; wa: string; pre: string }>(null)
  const nameRef = useRef<HTMLInputElement>(null), phoneRef = useRef<HTMLInputElement>(null)

  const code = resCode(rs)
  const preList = lines.map(l => `${l.q}× ${D[l.k].n}`).join(', ')
  const preText = lines.length ? `Pre-pedido ${fmt(total)}: ${preList}` : ''
  const waText = (n = name) => `Hola Wok & Fuego, quiero reservar: ${longD(days[rs.date])} a las ${rs.time}, zona ${zoneName(rs.zone)}, ${rs.guests} personas.${n.trim() ? ' A nombre de ' + n.trim() + '.' : ''}${lines.length ? ' ' + preText + '.' : ''}`

  const vName = (v = name) => { const ok = v.trim().length >= 2; setEName(ok ? '' : 'Escribe tu nombre (mín. 2 letras).'); return ok }
  const vPhone = (v = phone) => {
    let d = v.replace(/\D/g, '')
    if (d.length === 11 && d.startsWith('51')) d = d.slice(2)
    const ok = /^9\d{8}$/.test(d)
    setEPhone(ok ? '' : 'Celular peruano de 9 dígitos (9XX XXX XXX).'); return ok
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const a = vName(), b = vPhone()
    if (!a || !b) { (a ? phoneRef : nameRef).current?.focus(); return }
    setDone({ name: name.trim(), code, wa: WA + '?text=' + encodeURIComponent(waText() + ' Código ' + code + '.'), pre: preText })
  }
  const reset = () => { setDone(null); setName(''); setPhone(''); setEName(null); setEPhone(null) }

  return (
    <section className="res" id="reserva" aria-labelledby="resT">
      <div className="wrap">
        <Reveal className="res-panel">
          <div className="res-photo">
            <Photo name="ambient-2" alt="Salón de Wok & Fuego con luz cálida de noche" w={900} h={1400} />
            <div className="ticket" aria-live="polite">
              <div>
                <h4>Tu mesa <small>{code}</small></h4>
                <div className="tk-rows">
                  <div><small>Fecha</small><Flip v={longD(days[rs.date])} /></div>
                  <div><small>Hora</small><Flip v={rs.time} /></div>
                  <div><small>Zona</small><Flip v={zoneName(rs.zone)} /></div>
                  <div><small>Personas</small><Flip v={String(rs.guests)} /></div>
                </div>
              </div>
              <Qr seed={+code.slice(3) + 11} />
            </div>
          </div>
          <div className={'res-f' + (done ? ' done' : '')}>
            <h2 id="resT">Reserva una <span className="y">mesa.</span></h2>
            <p className="sub">Confirmamos por WhatsApp en minutos</p>
            <form noValidate onSubmit={submit}>
              <fieldset className="fld"><legend>Fecha</legend>
                <div className="hs">
                  {days.map((d, i) => {
                    const closed = d.getDay() === 1
                    return (
                      <button key={i} type="button" className={'dchip' + (i === rs.date ? ' on' : '')} aria-pressed={i === rs.date} disabled={closed} title={closed ? 'Lunes cerrado' : undefined} aria-label={longD(d) + (closed ? ' (cerrado)' : '')} onClick={() => set({ date: i })}>
                        <small>{i === 0 ? 'Hoy' : wd(d)}</small><b>{d.getDate()}</b>
                      </button>
                    )
                  })}
                </div>
              </fieldset>
              <fieldset className="fld"><legend>Hora</legend>
                <div className="hs">
                  {TIMES.map(t => <button key={t} type="button" className={'tchip' + (t === rs.time ? ' on' : '')} aria-pressed={t === rs.time} onClick={() => set({ time: t })}>{t}</button>)}
                </div>
              </fieldset>
              <fieldset className="fld"><legend>Zona</legend>
                <div className="zones">
                  {ZONES.map(([k, n, im, c]) => (
                    <button key={k} type="button" className={'zone' + (k === rs.zone ? ' on' : '')} aria-pressed={k === rs.zone} onClick={() => set({ zone: k })}>
                      <Photo name={im + '-s'} c={c} w={480} h={747} /><span>{n}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
              <div className="frow">
                <div className="fld">
                  <label htmlFor="gOut">Personas</label>
                  <div className="step">
                    <button type="button" aria-label="Quitar persona" onClick={() => set({ guests: Math.max(1, rs.guests - 1) })}><IMinus /></button>
                    <output id="gOut" aria-live="polite">{rs.guests}</output>
                    <button type="button" aria-label="Añadir persona" onClick={() => set({ guests: Math.min(MAX_GUESTS, rs.guests + 1) })}><IPlus /></button>
                  </div>
                </div>
                <div className="fld">
                  <label htmlFor="fName">Nombre</label>
                  <input ref={nameRef} className="inp" id="fName" name="name" autoComplete="name" placeholder="Tu nombre" required value={name}
                    aria-invalid={eName === null ? undefined : !!eName} aria-describedby="eName"
                    onChange={e => { setName(e.target.value); if (eName) vName(e.target.value) }} onBlur={() => name && vName()} />
                  <span className="err" id="eName">{eName}</span>
                </div>
                <div className="fld">
                  <label htmlFor="fPhone">Teléfono</label>
                  <input ref={phoneRef} className="inp" id="fPhone" name="tel" type="tel" inputMode="tel" autoComplete="tel" placeholder="9XX XXX XXX" required value={phone}
                    aria-invalid={ePhone === null ? undefined : !!ePhone} aria-describedby="ePhone"
                    onChange={e => { setPhone(e.target.value); if (ePhone) vPhone(e.target.value) }} onBlur={() => phone && vPhone()} />
                  <span className="err" id="ePhone">{ePhone}</span>
                </div>
              </div>
              <div className="preo" ref={preoRef}>
                {lines.length
                  ? <><span><b>Pre-pedido · {fmt(total)}</b> · {preList}</span><a href="#mesa">Editar</a></>
                  : <><span>Sin pre-pedido. Llega y pide en mesa o arma tu mesa ahora.</span><a href="#mesa">Arma tu mesa</a></>}
              </div>
              <div className="f-act">
                <button className="btn btn-y" type="submit">Solicitar mi mesa <Ic /></button>
                <button className="btn btn-o" type="button" onClick={() => setPlan(true)}>Ver sala en 3D</button>
                <a className="wa" href={WA + '?text=' + encodeURIComponent(waText())} target="_blank" rel="noopener"><IWa />Reservar por WhatsApp</a>
              </div>
            </form>
            <div className="res-ok" role="status">
              {done && (
                <>
                  <h3>¡Mesa solicitada!</h3>
                  <p>
                    <b>{done.name}</b>, te esperamos el <b>{longD(days[rs.date])}</b> a las <b>{rs.time}</b> en <b>{zoneName(rs.zone)}</b> ({rs.guests} {rs.guests === 1 ? 'persona' : 'personas'}). Código <b>{done.code}</b>.
                    {done.pre && <><br />{done.pre}.</>}
                    <br /><small>Simulación: no se envió ningún dato. Confirma por WhatsApp para asegurar tu mesa.</small>
                  </p>
                  <div className="f-act">
                    <a className="btn btn-y" href={done.wa} target="_blank" rel="noopener">Confirmar por WhatsApp <Ic><IWa /></Ic></a>
                    <button className="btn btn-o" type="button" onClick={reset}>Nueva reserva</button>
                  </div>
                </>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
