import { useRef, useState } from 'react'
import MathFormula from '../MathFormula'
import { useTrack } from '../../lib/tracking'

// Lienzo del SVG en unidades propias. Como la gráfica ocupa todo el ancho de la guía (~700 px),
// cada unidad se ve a ~1.25 px: un fontSize de 13 se lee como 16 px.
const W = 560
const H = 340
const PAD = { l: 44, r: 24, t: 24, b: 40 }
const X_MIN = 0.05
const X_MAX = 7.5
const Y_MIN = -2.8
const Y_MAX = 2.8
const X_TICKS = [1, 2, 3, 4, 5, 6, 7]
const Y_TICKS = [-2, -1, 0, 1, 2]

const COLORS = { curve: '#7c3aed', one: '#7c3aed', b: '#0891b2', inv: '#d97706', asymptote: '#dc2626' }

function toSVG(x: number, y: number) {
  const gw = W - PAD.l - PAD.r
  const gh = H - PAD.t - PAD.b
  return { sx: PAD.l + ((x - X_MIN) / (X_MAX - X_MIN)) * gw, sy: PAD.t + ((Y_MAX - y) / (Y_MAX - Y_MIN)) * gh }
}

const fmt = (n: number, d = 2) => (Number.isInteger(n) ? String(n) : n.toFixed(d).replace(/0+$/, '').replace(/\.$/, ''))

/** Gráfica interactiva de f(x) = log_b(x) (migrada del v1, con textos y controles más grandes). */
export default function LogGraphExplorer() {
  const [base, setBase] = useState(2)
  const [showAsymptote, setShowAsymptote] = useState(true)
  const [showKeyPoints, setShowKeyPoints] = useState(true)
  const track = useTrack()
  const reported = useRef(false)

  const changeBase = (v: number) => {
    setBase(v)
    if (!reported.current) {
      reported.current = true
      track({ kind: 'interact', meta: { component: 'log-graph-explorer' } })
    }
  }

  const pts: string[] = []
  for (let i = 0; i <= 400; i++) {
    const x = X_MIN + (i / 400) * (X_MAX - X_MIN)
    const y = Math.log(x) / Math.log(base)
    if (y >= Y_MIN - 0.05 && y <= Y_MAX + 0.05) {
      const { sx, sy } = toSVG(x, y)
      pts.push(`${sx.toFixed(1)},${sy.toFixed(1)}`)
    }
  }

  const keyPoints = [
    { x: 1, y: 0, tex: '(1,\\ 0)', label: '(1, 0)', name: 'Corte con el eje x', color: COLORS.one },
    { x: base, y: 1, tex: `(${fmt(base, 1)},\\ 1)`, label: `(${fmt(base, 1)}, 1)`, name: 'Un paso arriba: (b, 1)', color: COLORS.b },
    { x: 1 / base, y: -1, tex: `(${fmt(1 / base)},\\ -1)`, label: `(${fmt(1 / base)}, −1)`, name: 'Un paso abajo: (1/b, −1)', color: COLORS.inv },
  ]
  const visible = keyPoints.filter((p) => p.x > X_MIN && p.x < X_MAX)
  const origin = toSVG(0, 0)
  const decreasing = base < 1

  const traits = [
    { label: 'Dominio', tex: '(0,\\ +\\infty)' },
    { label: 'Rango', tex: '(-\\infty,\\ +\\infty)' },
    { label: 'Asíntota vertical', tex: 'x = 0' },
    { label: 'Corte con el eje x', tex: '(1,\\ 0)' },
    { label: 'Monotonía', text: decreasing ? 'Decreciente ↘' : 'Creciente ↗' },
    { label: 'Concavidad', text: decreasing ? 'Hacia arriba' : 'Hacia abajo' },
  ]

  return (
    <div className="not-prose my-8 space-y-5">
      {/* Gráfica a todo el ancho */}
      <figure className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-2 flex items-center justify-between px-1">
          <MathFormula formula={`f(x) = \\log_{${fmt(base, 1)}}(x)`} className="text-2xl text-brand-700 dark:text-brand-500" />
          <span className="text-sm text-slate-500">Escala: 1 cuadro = 1 unidad</span>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full text-slate-500 dark:text-slate-400" role="img" aria-label={`Gráfica de log en base ${fmt(base, 1)}`}>
          {X_TICKS.map((t) => {
            const { sx } = toSVG(t, 0)
            return <line key={`gx${t}`} x1={sx} x2={sx} y1={PAD.t} y2={H - PAD.b} stroke="currentColor" strokeOpacity={0.25} strokeDasharray="3 4" />
          })}
          {Y_TICKS.map((t) => {
            const { sy } = toSVG(0, t)
            return <line key={`gy${t}`} x1={PAD.l} x2={W - PAD.r} y1={sy} y2={sy} stroke="currentColor" strokeOpacity={0.25} strokeDasharray="3 4" />
          })}

          {/* Ejes */}
          <line x1={PAD.l} x2={W - PAD.r} y1={origin.sy} y2={origin.sy} stroke="currentColor" strokeWidth={1.5} />
          <line x1={origin.sx} x2={origin.sx} y1={PAD.t} y2={H - PAD.b} stroke="currentColor" strokeWidth={1.5} />
          {X_TICKS.map((t) => {
            const { sx } = toSVG(t, 0)
            return <text key={`lx${t}`} x={sx} y={origin.sy + 20} textAnchor="middle" fontSize={13} fill="currentColor">{t}</text>
          })}
          {Y_TICKS.filter((t) => t !== 0).map((t) => {
            const { sy } = toSVG(0, t)
            return <text key={`ly${t}`} x={origin.sx - 10} y={sy + 5} textAnchor="end" fontSize={13} fill="currentColor">{t}</text>
          })}
          <text x={W - PAD.r + 4} y={origin.sy + 5} fontSize={15} fontStyle="italic" fill="currentColor">x</text>
          <text x={origin.sx + 8} y={PAD.t - 6} fontSize={15} fontStyle="italic" fill="currentColor">y</text>

          {showAsymptote && (
            <g>
              <line x1={origin.sx} x2={origin.sx} y1={PAD.t} y2={H - PAD.b} stroke={COLORS.asymptote} strokeWidth={2.5} strokeDasharray="7 5" />
              <text x={origin.sx + 10} y={PAD.t + 14} fontSize={13} fontWeight={600} fill={COLORS.asymptote}>asíntota x = 0</text>
            </g>
          )}

          <path d={pts.length > 1 ? `M ${pts.join(' L ')}` : ''} fill="none" stroke={COLORS.curve} strokeWidth={3.5} strokeLinecap="round" />

          {showKeyPoints &&
            visible.map((p) => {
              const { sx, sy } = toSVG(p.x, p.y)
              // La curva sube hacia la derecha: arriba a la izquierda (y ≥ 0) y abajo a la derecha (y < 0) quedan libres.
              const above = p.y >= 0
              return (
                <g key={p.label}>
                  <circle cx={sx} cy={sy} r={7} fill={p.color} stroke="white" strokeWidth={2.5} />
                  <text x={above ? sx - 12 : sx + 12} y={above ? sy - 12 : sy + 22} textAnchor={above ? 'end' : 'start'} fontSize={15} fontWeight={700} fill={p.color} stroke="white" strokeWidth={4} paintOrder="stroke">
                    {p.label}
                  </text>
                </g>
              )
            })}
        </svg>
      </figure>

      {/* Controles */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-end justify-between gap-4">
          <label htmlFor="log-base" className="text-base font-semibold text-slate-700 dark:text-slate-200">
            Base de la función (b)
          </label>
          <span className="font-mono text-4xl font-bold text-brand-600">{fmt(base, 1)}</span>
        </div>
        <input id="log-base" type="range" min={1.2} max={8} step={0.1} value={base} onChange={(e) => changeBase(parseFloat(e.target.value))} className="mt-3 h-3 w-full cursor-pointer accent-brand-600" />
        <div className="mt-1 flex justify-between text-sm text-slate-500">
          <span>b = 1.2 · sube muy rápido</span>
          <span>b = 8 · casi plana</span>
        </div>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-base">
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={showAsymptote} onChange={(e) => setShowAsymptote(e.target.checked)} className="h-5 w-5 accent-red-600" />
            Mostrar asíntota vertical
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={showKeyPoints} onChange={(e) => setShowKeyPoints(e.target.checked)} className="h-5 w-5 accent-brand-600" />
            Mostrar puntos clave
          </label>
        </div>
      </div>

      {/* Puntos clave */}
      {showKeyPoints && (
        <div className="grid gap-3 sm:grid-cols-3">
          {keyPoints.map((p) => (
            <div key={p.name} className="rounded-2xl border-2 bg-white p-4 dark:bg-slate-900" style={{ borderColor: p.color }}>
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{p.name}</p>
              <MathFormula formula={p.tex} className="mt-1 text-2xl font-bold" />
            </div>
          ))}
        </div>
      )}

      {/* Características */}
      <div>
        <p className="mb-3 text-lg font-semibold text-slate-800 dark:text-slate-100">
          Características de <MathFormula formula={`f(x) = \\log_{${fmt(base, 1)}}(x)`} />
        </p>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {traits.map((t) => (
            <div key={t.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm font-medium uppercase tracking-wide text-slate-500">{t.label}</p>
              <p className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{t.tex ? <MathFormula formula={t.tex} /> : t.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
