import { useEffect, useRef, useState } from 'react'
import './MotorDemo.css'

type Mode = 'speed' | 'fixed'
type GainName = 'start' | 'tuned'
type Sample = { rpm: number; duty: number; target: number }
type Settings = { mode: Mode; target: number; grams: number; gains: GainName }
type View = { rpm: number; duty: number; angle: number; samples: Sample[] }

const GAINS: Record<GainName, { kp: number; ki: number }> = { start: { kp: 0.002, ki: 0.02 }, tuned: { kp: 0.006, ki: 0.08 } }
const WEIGHTS = [0, 22, 44]
const DT = 0.001 // the firmware's 1 kHz loop
const SPEED_WINDOW = 20 // ms of encoder counts per speed reading
const COUNTS_PER_TURN = 1441

// Simulated motor, fitted to recordings of the real one with no load.
const POWER_TO_RPM = [[0.085, 0], [0.153, 30], [0.4, 120], [0.571, 180], [1, 312]]
const TIME_CONSTANT = 0.04
const BREAKAWAY = 0.125 // power needed to start turning
const RPM_LOST_PER_GRAM = 23 / 22 // from the one real lift: 22 g cost about 23 RPM

const SAMPLE_MS = 20
const HISTORY = 250 // 5 s of samples
const RPM_MAX = 270

function interpolate(x: number, from: 0 | 1) {
  const to = from === 0 ? 1 : 0
  if (x <= POWER_TO_RPM[0][from]) return POWER_TO_RPM[0][to]
  for (let i = 1; i < POWER_TO_RPM.length; i++) {
    const a = POWER_TO_RPM[i - 1], b = POWER_TO_RPM[i]
    if (x <= b[from]) return a[to] + (b[to] - a[to]) * (x - a[from]) / (b[from] - a[from])
  }
  return POWER_TO_RPM[POWER_TO_RPM.length - 1][to]
}
const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x))

class Motor {
  rpm = 0
  counts = 0
  duty = 0
  measured = 0
  integrator = 0
  ticks = 0
  history: number[] = Array(SPEED_WINDOW).fill(0)
  samples: Sample[] = []

  resetController() { this.integrator = 0 }

  // Port of pid_update() in firmware/pid.c, with the derivative off as it is on the real motor.
  pid(target: number, { kp, ki }: { kp: number; ki: number }) {
    const error = target - this.measured
    const next = this.integrator + ki * error * DT
    const out = kp * error + next
    const stuck = (out > 1 && error > 0) || (out < 0 && error < 0)
    if (!stuck) this.integrator = next
    return clamp(out, 0, 1)
  }

  // One millisecond: move the motor, read the encoder, then set the power.
  tick({ mode, target, grams, gains }: Settings) {
    let heading = Math.max(0, interpolate(this.duty, 0) - grams * RPM_LOST_PER_GRAM)
    if (this.rpm < 1 && this.duty < BREAKAWAY) heading = 0
    this.rpm += (heading - this.rpm) * DT / TIME_CONSTANT
    this.counts += this.rpm / 60 * COUNTS_PER_TURN * DT

    const count = Math.floor(this.counts), slot = this.ticks % SPEED_WINDOW
    this.measured = (count - this.history[slot]) / COUNTS_PER_TURN * 60 / (SPEED_WINDOW * DT)
    this.history[slot] = count

    this.duty = mode === 'speed' ? this.pid(target, GAINS[gains]) : interpolate(target, 1)
    if (++this.ticks % SAMPLE_MS === 0) {
      this.samples.push({ rpm: this.measured, duty: this.duty, target })
      if (this.samples.length > HISTORY) this.samples.shift()
    }
  }

  view(): View {
    const recent = this.samples.slice(-10)
    const mean = (key: 'rpm' | 'duty') => recent.length ? recent.reduce((sum, s) => sum + s[key], 0) / recent.length : 0
    return { rpm: mean('rpm'), duty: mean('duty'), angle: this.counts / COUNTS_PER_TURN * 360 % 360, samples: [...this.samples] }
  }
}

const X0 = 34, X1 = 470, Y0 = 14, Y1 = 164
const plotX = (i: number, length: number) => X0 + (X1 - X0) * (HISTORY - length + i) / (HISTORY - 1)
const rpmY = (rpm: number) => Y1 - (Y1 - Y0) * clamp(rpm, 0, RPM_MAX) / RPM_MAX
const line = (samples: Sample[], y: (s: Sample) => number) => samples.map((s, i) => `${plotX(i, samples.length).toFixed(1)},${y(s).toFixed(1)}`).join(' ')

function explain({ mode, target, grams }: Settings) {
  if (mode === 'fixed') return grams ? 'Fixed power: the weight slows the motor down, or stops it at low speeds, and nothing makes up for it.' : `Fixed power: enough for ${target} RPM with nothing attached. Now hang a weight.`
  return grams ? 'Speed control: the weight slows the motor for a moment, then the controller adds power until the speed is back.' : `Speed control: the controller finds the power needed for ${target} RPM. Now hang a weight.`
}

export function MotorDemo() {
  const [settings, setSettings] = useState<Settings>({ mode: 'speed', target: 120, grams: 0, gains: 'tuned' })
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [onScreen, setOnScreen] = useState(false)
  const [view, setView] = useState<View>({ rpm: 0, duty: 0, angle: 0, samples: [] })
  const rootRef = useRef<HTMLDivElement>(null)
  const motorRef = useRef<Motor | null>(null)
  const settingsRef = useRef(settings)
  useEffect(() => { settingsRef.current = settings }, [settings])

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting))
    if (rootRef.current) observer.observe(rootRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!playing || !onScreen) return
    let frame = 0, last = performance.now(), owed = 0
    const loop = (now: number) => {
      const motor = motorRef.current ??= new Motor()
      owed += Math.min(now - last, 50); last = now
      for (; owed >= 1; owed--) motor.tick(settingsRef.current)
      setView(motor.view())
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [playing, onScreen])

  const change = (next: Partial<Settings>) => {
    // Like the firmware, start the controller fresh when speed control is switched on.
    if (next.mode === 'speed' && settings.mode !== 'speed') motorRef.current?.resetController()
    setSettings(s => ({ ...s, ...next }))
    setPlaying(true)
  }
  const restart = () => { motorRef.current = new Motor(); setPlaying(true) }

  const { mode, target, grams, gains } = settings
  const bag = grams === 44 ? 34 : 26
  const choice = (label: string, on: boolean, pick: () => void) => <button key={label} type="button" className={on ? 'md-on' : ''} aria-pressed={on} onClick={pick}>{label}</button>

  return <div className="motor-demo" ref={rootRef}>
    <div className="md-top">
      <svg className="md-motor" viewBox="0 0 200 200" role="img" aria-label={`Motor spool with ${grams ? `a ${grams} gram weight on a thread` : 'no weight'}`}>
        <rect className="md-body" x="52" y="30" width="96" height="84" rx="12"/>
        <circle className="md-face" cx="100" cy="72" r="33"/>
        {grams > 0 && <g>
          <line className="md-thread" x1="122" y1="72" x2="122" y2="146" strokeDashoffset={view.angle / 360 * 24}/>
          <path className="md-bag" d={`M122 146 l${-bag / 2} 12 v${bag - 4} h${bag} v${4 - bag} Z`}/>
          <text className="md-grams" x={122 + bag / 2 + 6} y="172">{grams} g</text>
        </g>}
        <g transform={`rotate(${view.angle.toFixed(1)} 100 72)`}>
          <circle className="md-spool" cx="100" cy="72" r="22"/>
          <path className="md-flag" d="M97 72 V28 H115 V44 H103 V72 Z"/>
          <circle className="md-shaft" cx="100" cy="72" r="5"/>
        </g>
      </svg>
      <svg className="md-plot" viewBox="0 0 480 190" role="img" aria-label="Graph of the last five seconds of motor speed and power">
        {[0, 60, 120, 180, 240].map(v => <g key={v}><line className="md-grid" x1={X0} x2={X1} y1={rpmY(v)} y2={rpmY(v)}/><text x={X0 - 6} y={rpmY(v) + 3.5} textAnchor="end">{v}</text></g>)}
        <polyline className="md-line-power" points={line(view.samples, s => Y1 - (Y1 - Y0) * s.duty)}/>
        <polyline className="md-line-target" points={line(view.samples, s => rpmY(s.target))}/>
        <polyline className="md-line-speed" points={line(view.samples, s => rpmY(s.rpm))}/>
        <text x={X0} y="182">5 s ago</text><text x={X1} y="182" textAnchor="end">now</text>
      </svg>
    </div>
    <div className="md-legend"><span className="md-key-speed">Speed (RPM)</span><span className="md-key-target">Target</span><span className="md-key-power">Power (full height is 100%)</span></div>

    <dl className="md-stats">
      <div><dt>Speed</dt><dd>{Math.round(view.rpm)} RPM</dd></div>
      <div><dt>Target</dt><dd>{target} RPM</dd></div>
      <div><dt>Motor power</dt><dd>{Math.round(view.duty * 100)}%</dd></div>
    </dl>
    <p className="md-note" aria-live="polite">{explain(settings)}</p>

    <div className="md-controls">
      <div role="group" aria-label="Control"><span>Control</span>{choice('Speed control', mode === 'speed', () => change({ mode: 'speed' }))}{choice('Fixed power', mode === 'fixed', () => change({ mode: 'fixed' }))}</div>
      <div role="group" aria-label="Weight"><span>Weight</span>{WEIGHTS.map(g => choice(g ? `${g} g` : 'None', grams === g, () => change({ grams: g })))}</div>
      <div role="group" aria-label="Controller settings"><span>Settings</span>{choice('Before tuning', gains === 'start', () => change({ gains: 'start' }))}{choice('Tuned', gains === 'tuned', () => change({ gains: 'tuned' }))}</div>
      <label><span>Target speed</span><input type="range" min="30" max="210" step="10" value={target} aria-valuetext={`${target} RPM`} onChange={e => change({ target: Number(e.target.value) })}/></label>
      <div className="md-actions"><button type="button" onClick={restart}>Restart from a stop</button><button type="button" onClick={() => setPlaying(p => !p)}>{playing ? 'Pause' : 'Play'}</button></div>
    </div>
  </div>
}
