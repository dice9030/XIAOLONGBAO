import { RM } from './env'

/* Efectos de canvas: brasas, vapor y llama (simulación de fuego por celdas).
   Se dimensionan con ResizeObserver y se pausan fuera de viewport con IntersectionObserver. */
export type FxType = 'embers' | 'steam' | 'flame'
type Particle = { x: number; y: number; vx: number; vy: number; life: number; max: number; ph: number; s?: number; r?: number; g?: number }

const SPR: Record<string, HTMLCanvasElement> = {}
function sprite(key: string, stops: [number, string][]) {
  if (SPR[key]) return SPR[key]
  const r = 64, c = document.createElement('canvas')
  c.width = c.height = r * 2
  const x = c.getContext('2d')!
  const g = x.createRadialGradient(r, r, 0, r, r, r)
  stops.forEach(s => g.addColorStop(s[0], s[1]))
  x.fillStyle = g; x.fillRect(0, 0, r * 2, r * 2)
  return (SPR[key] = c)
}
const sEmber = () => sprite('e', [[0, 'rgba(255,245,210,1)'], [0.2, 'rgba(255,180,70,.95)'], [0.5, 'rgba(255,90,31,.3)'], [1, 'rgba(255,60,20,0)']])
const sSteam = () => sprite('s', [[0, 'rgba(255,255,255,.5)'], [0.45, 'rgba(255,255,255,.2)'], [1, 'rgba(255,255,255,0)']])
const R = Math.random

export class FX {
  private ctx: CanvasRenderingContext2D
  private ps: Particle[] = []
  private on = false
  private vis = false
  private w = 0
  private h = 0
  private d = 1
  private t = 0
  private last = 0
  private raf = 0
  private n: number
  private bg: CanvasGradient | null = null
  private fc = 0
  private fr = 0
  private fire = new Float32Array(0)
  private acc = 0
  private decay = 0
  private off: HTMLCanvasElement | null = null
  private octx: CanvasRenderingContext2D | null = null
  private img: ImageData | null = null
  private ro: ResizeObserver
  private io: IntersectionObserver
  private cv: HTMLCanvasElement
  private type: FxType
  private spread: number

  constructor(cv: HTMLCanvasElement, type: FxType, n: number, spread = 0.45) {
    this.cv = cv; this.type = type; this.n = n; this.spread = spread
    this.ctx = cv.getContext('2d')!
    this.ro = new ResizeObserver(() => this.size())
    this.ro.observe(cv)
    this.io = new IntersectionObserver(es => { this.vis = es[es.length - 1].isIntersecting; if (this.vis) this.start(); else this.stop() }, { rootMargin: '80px' })
    this.io.observe(cv)
  }
  destroy() { this.stop(); this.ro.disconnect(); this.io.disconnect() }

  private size() {
    const r = this.cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.5)
    const w = Math.round(r.width * d), h = Math.round(r.height * d)
    if (!w || !h || (w === this.w && h === this.h)) return
    this.cv.width = w; this.cv.height = h; this.w = w; this.h = h; this.d = d; this.ps = []; this.bg = null
    if (this.type === 'flame') { this.fireInit(); this.n = Math.min(this.n, 24) }
    for (let i = 0; i < this.n; i++) this.ps.push(this.spawn(true))
    if (RM) { for (let i = 0; i < 60; i++) this.step(1 / 30); this.draw() }
    else if (this.vis) this.start()
  }
  private spawn(init: boolean): Particle {
    const { w, h, d } = this
    if (this.type === 'embers') return { x: R() * w, y: init ? R() * h : h + 10, vx: (R() - 0.5) * 20 * d, vy: -(25 + R() * 70) * d, life: init ? R() * 3 : 0, max: 2.5 + R() * 4, s: (0.8 + R() * 2.2) * d, ph: R() * 6.3 }
    if (this.type === 'steam') {
      const m = Math.min(w, h)
      return { x: w * (0.5 + (R() - 0.5) * this.spread), y: init ? h * (0.25 + R() * 0.75) : h * (0.8 + R() * 0.25), vx: (R() - 0.5) * 10 * d, vy: -(0.06 + R() * 0.08) * h, r: m * (0.1 + R() * 0.12), g: m * (0.04 + R() * 0.05), life: init ? R() * 3 : 0, max: 3 + R() * 3, ph: R() * 6.3 }
    }
    return { x: w / 2 + (R() - 0.5) * w * 0.4, y: h * (0.55 + R() * 0.4), vx: (R() - 0.5) * 30 * d, vy: -(40 + R() * 90) * d, life: init ? R() * 2 : 0, max: 1 + R() * 1.6, s: (0.8 + R() * 1.6) * d, ph: R() * 6.3 }
  }
  private fireInit() {
    const cols = 60, rows = Math.min(140, Math.max(44, Math.round((cols * this.h) / this.w)))
    this.fc = cols; this.fr = rows; this.fire = new Float32Array(cols * rows); this.acc = 0
    this.off = document.createElement('canvas'); this.off.width = cols; this.off.height = rows
    this.octx = this.off.getContext('2d')!; this.img = this.octx.createImageData(cols, rows)
    this.decay = 1 / (rows * 0.62)
    for (let i = 0; i < rows; i++) this.fireStep()
  }
  private fireStep() {
    const c = this.fc, r = this.fr, f = this.fire, dm = this.decay
    const bw = c * 0.5, x0 = (c - bw) / 2
    for (let x = 0; x < c; x++) {
      const inB = x >= x0 && x < x0 + bw
      const e = inB ? Math.min(1, Math.min(x - x0, x0 + bw - x) / (c * 0.14)) : 0
      f[(r - 1) * c + x] = inB ? e * (R() < 0.55 ? 1 : 0.25 + R() * 0.4) : 0
      f[(r - 2) * c + x] = f[(r - 1) * c + x] * 0.9 + f[(r - 2) * c + x] * 0.1
    }
    for (let y = 0; y < r - 2; y++) {
      const yb = (y + 1) * c, yb2 = (y + 2) * c
      for (let x = 1; x < c - 1; x++) {
        const xs = Math.min(c - 2, Math.max(1, x + ((R() * 3) | 0) - 1))
        const v = (f[yb + xs - 1] + f[yb + xs] + f[yb + xs + 1] + f[yb2 + xs]) * 0.25 - dm * (0.4 + R() * 0.9)
        f[y * c + x] = v > 0 ? v : 0
      }
    }
    const d = this.img!.data
    for (let i = 0; i < c * r; i++) {
      const t = f[i]; let Rr: number, G: number, B: number
      if (t < 0.35) { const k = t / 0.35; Rr = 40 + k * 170; G = k * 20; B = 10 + k * 10 }
      else if (t < 0.6) { const k = (t - 0.35) / 0.25; Rr = 210 + k * 45; G = 20 + k * 90; B = 20 }
      else if (t < 0.82) { const k = (t - 0.6) / 0.22; Rr = 255; G = 110 + k * 100; B = 20 + k * 20 }
      else { const k = (t - 0.82) / 0.18; Rr = 255; G = 210 + k * 45; B = 40 + k * 170 }
      const j = i * 4; d[j] = Rr; d[j + 1] = G; d[j + 2] = B; d[j + 3] = Math.min(255, t * 2.6 * 255)
    }
    this.octx!.putImageData(this.img!, 0, 0)
  }
  private start() {
    if (RM || this.on || !this.w) return
    this.on = true; this.last = performance.now(); this.raf = requestAnimationFrame(this.loop)
  }
  private stop() { this.on = false; cancelAnimationFrame(this.raf) }
  private loop = (t: number) => {
    if (!this.on) return
    const dt = Math.min((t - this.last) / 1000, 0.05); this.last = t
    this.step(dt); this.draw()
    this.raf = requestAnimationFrame(this.loop)
  }
  private step(dt: number) {
    this.t += dt; const d = this.d
    if (this.type === 'flame') { this.acc += dt; let n = 0; while (this.acc > 1 / 32 && n < 3) { this.fireStep(); this.acc -= 1 / 32; n++ } }
    for (let i = 0; i < this.ps.length; i++) {
      const p = this.ps[i]; p.life += dt
      if (this.type === 'embers') { p.x += (p.vx + Math.sin(p.life * 2.2 + p.ph) * 16 * d) * dt; p.y += p.vy * dt }
      else if (this.type === 'steam') { p.x += (p.vx + Math.sin(p.life * 0.9 + p.ph) * 8 * d) * dt; p.y += p.vy * dt; p.r! += p.g! * dt }
      else { p.x += (p.vx + Math.sin(p.life * 3 + p.ph) * 20 * d) * dt; p.y += p.vy * dt }
      if (p.life > p.max || p.y < -60 * d) this.ps[i] = this.spawn(false)
    }
  }
  private draw() {
    const c = this.ctx, { w, h } = this
    c.clearRect(0, 0, w, h)
    if (this.type === 'steam') {
      c.globalCompositeOperation = 'source-over'
      const sp = sSteam()
      for (const p of this.ps) { const k = p.life / p.max; c.globalAlpha = Math.sin(Math.PI * k) * 0.55; c.drawImage(sp, p.x - p.r!, p.y - p.r!, p.r! * 2, p.r! * 2) }
      c.globalAlpha = 1; return
    }
    const se = sEmber()
    c.globalCompositeOperation = 'lighter'
    if (this.type === 'embers') {
      for (const p of this.ps) { const k = p.life / p.max; c.globalAlpha = Math.sin(Math.PI * k) * (0.6 + 0.4 * Math.sin(p.life * 9 + p.ph)); const s = p.s! * 5; c.drawImage(se, p.x - s / 2, p.y - s / 2, s, s) }
    } else {
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1
      if (!this.bg) { const g = c.createRadialGradient(w / 2, h, 0, w / 2, h, Math.max(w, h) * 0.9); g.addColorStop(0, '#3a0d05'); g.addColorStop(0.55, '#160504'); g.addColorStop(1, '#0b0302'); this.bg = g }
      c.fillStyle = this.bg; c.fillRect(0, 0, w, h)
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'
      const sx = Math.sin(this.t * 1.7) * w * 0.012
      c.drawImage(this.off!, sx, h * 0.02, w, h * 1.06)
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.3; c.drawImage(this.off!, sx - w * 0.04, 0, w * 1.08, h * 1.08)
      for (const p of this.ps) { const k = p.life / p.max; c.globalAlpha = Math.sin(Math.PI * k); const s = p.s! * 5; c.drawImage(se, p.x - s / 2, p.y - s / 2, s, s) }
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'
  }
}
