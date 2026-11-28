import { AlertTriangle, CheckCircle2, Sigma } from 'lucide-react'
import { useRef, useState } from 'react'
import MathFormula from '../MathFormula'
import RichText from '../RichText'
import { useTrack } from '../../lib/tracking'

/** Número escrito por el estudiante: entero, decimal (con punto o coma) o fracción a/b. */
type Num = { value: number; tex: string; simple: boolean }

export function parseNum(raw: string): Num | null {
  const s = raw.trim().replace(',', '.')
  const frac = s.match(/^(-?)(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/)
  if (frac) {
    const [, sign, p, q] = frac
    if (Number(q) === 0) return null
    const value = (sign ? -1 : 1) * (Number(p) / Number(q))
    return { value, tex: `${sign}\\tfrac{${p}}{${q}}`, simple: false }
  }
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null
  const value = Number(s)
  return { value, tex: s, simple: Number.isInteger(value) && value >= 0 }
}

/** La base va entre paréntesis si es fracción, decimal o negativa: (0.5)^x, (1/2)^x. */
const baseTex = (b: Num) => (b.simple ? b.tex : `\\left(${b.tex}\\right)`)

/** Si x = log_b(c) es un racional sencillo p/q (q ≤ 6), lo devuelve en LaTeX. */
export function exactExponent(b: number, c: number): string | null {
  const x = Math.log(c) / Math.log(b)
  for (let q = 1; q <= 6; q++) {
    const p = Math.round(x * q)
    if (Math.abs(x - p / q) < 1e-9 && Math.abs(Math.pow(b, p / q) - c) <= 1e-9 * Math.max(1, Math.abs(c))) {
      const g = gcd(Math.abs(p), q)
      const [pp, qq] = [p / g, q / g]
      if (qq === 1) return String(pp)
      return `${pp < 0 ? '-' : ''}\\tfrac{${Math.abs(pp)}}{${qq}}`
    }
  }
  return null
}
const gcd = (a: number, b: number): number => (b === 0 ? a || 1 : gcd(b, a % b))

const round = (v: number, d = 4) => {
  const r = Number(v.toFixed(d))
  return Object.is(r, -0) ? '0' : String(r)
}

type Step = { title: string; tex: string; note?: string }

const PRESETS: { b: string; c: string; tipo: string }[] = [
  { b: '2', c: '32', tipo: 'exacta' },
  { b: '2', c: '0.125', tipo: 'exacta' },
  { b: '4', c: '8', tipo: 'exacta' },
  { b: '1/2', c: '16', tipo: 'exacta' },
  { b: '2', c: '10', tipo: 'con logaritmo' },
  { b: '5', c: '100', tipo: 'con logaritmo' },
  { b: '1.08', c: '2', tipo: 'con logaritmo' },
  { b: '3', c: '-9', tipo: 'sin solución' },
]

/**
 * Resuelve b^x = c siguiendo el algoritmo de la guía:
 * 1) si c ≤ 0 no hay solución; 2) si c es potencia exacta de b se igualan exponentes;
 * 3) si no, se aplica logaritmo, se baja el exponente, se despeja y se verifica.
 */
export default function ExponentialSolver() {
  const [bRaw, setBRaw] = useState('2')
  const [cRaw, setCRaw] = useState('10')
  const [solved, setSolved] = useState(false)
  const track = useTrack()
  const reported = useRef(false)

  const b = parseNum(bRaw)
  const c = parseNum(cRaw)

  let problem: string | null = null
  if (!b) problem = 'Escribe la base como número entero, decimal o fracción (por ejemplo 2, 1.5 o 1/2).'
  else if (!c) problem = 'Escribe el resultado como número entero, decimal o fracción (por ejemplo 10, 0.125 o 1/8).'
  else if (b.value <= 0) problem = 'La base debe ser positiva: con una base negativa o cero, $b^x$ no está definida para todos los reales.'
  else if (b.value === 1) problem = 'La base no puede ser $1$: $1^x = 1$ para todo $x$, así que la ecuación no sirve para hallar $x$.'

  const equation = b && c ? `${baseTex(b)}^{x} = ${c.tex}` : 'b^{x} = c'

  let steps: Step[] = []
  let verdict: { kind: 'none' | 'exact' | 'approx'; tex: string } | null = null

  if (!problem && b && c) {
    const B = baseTex(b)
    if (c.value <= 0) {
      steps = [
        { title: 'Escribir la ecuación', tex: equation },
        {
          title: 'Analizar el signo',
          tex: `${B}^{x} > 0 \\ \\text{para todo } x \\in \\mathbb{R}`,
          note: `Una potencia de base positiva nunca es cero ni negativa, y aquí el resultado es $${c.tex} \\le 0$.`,
        },
      ]
      verdict = { kind: 'none', tex: '\\text{La ecuación no tiene solución real}' }
    } else {
      const n = exactExponent(b.value, c.value)
      if (n !== null) {
        steps = [
          { title: 'Escribir la ecuación', tex: equation },
          { title: 'Escribir el resultado como potencia de la base', tex: `${c.tex} = ${B}^{${n}}`, note: 'Probamos con potencias de la base; aquí el resultado es una potencia exacta.' },
          { title: 'Igualar los exponentes', tex: `${B}^{x} = ${B}^{${n}} \\;\\Rightarrow\\; x = ${n}`, note: 'Si dos potencias de la misma base (positiva y distinta de 1) son iguales, sus exponentes son iguales.' },
        ]
        verdict = { kind: 'exact', tex: `x = ${n}` }
      } else {
        const lb = Math.log10(b.value)
        const lc = Math.log10(c.value)
        const x = lc / lb
        const xr = round(x)
        steps = [
          { title: 'Escribir la ecuación', tex: equation, note: `El resultado $${c.tex}$ no es una potencia exacta de la base, así que usamos logaritmos.` },
          { title: 'Aplicar logaritmo (base 10) a ambos lados', tex: `\\log\\!\\left(${B}^{x}\\right) = \\log(${c.tex})`, note: 'Si $A = B$ con $A, B > 0$, entonces $\\log(A) = \\log(B)$.' },
          { title: 'Bajar el exponente (propiedad de la potencia)', tex: `x \\cdot \\log(${b.tex}) = \\log(${c.tex})`, note: 'Por la propiedad $\\log(b^{x}) = x \\cdot \\log(b)$.' },
          {
            title: 'Despejar x',
            tex: `x = \\dfrac{\\log(${c.tex})}{\\log(${b.tex})} = \\log_{${b.tex}}(${c.tex})`,
            note: 'Se puede dividir entre $\\log(b)$ porque $b \\neq 1$, así que $\\log(b) \\neq 0$. Esta es la solución exacta; con $\\ln$ en lugar de $\\log$ se obtiene lo mismo.',
          },
          {
            title: 'Calcular el valor aproximado',
            tex: `x \\approx \\dfrac{${round(lc)}}{${round(lb)}} \\approx ${xr}`,
            note: 'Los logaritmos se muestran redondeados a 4 decimales; el cociente se calcula con todos los decimales.',
          },
          {
            title: 'Verificar',
            tex: `${B}^{${xr}} \\approx ${round(Math.pow(b.value, Number(xr)), 4)} \\approx ${c.tex}`,
            note: 'Al sustituir el valor aproximado en la ecuación original se recupera el resultado.',
          },
        ]
        verdict = { kind: 'approx', tex: `x = \\log_{${b.tex}}(${c.tex}) \\approx ${xr}` }
      }
    }
  }

  const solve = () => {
    setSolved(true)
    if (!reported.current) {
      reported.current = true
      track({ kind: 'interact', meta: { component: 'exponential-solver' } })
    }
  }
  const edit = (set: (v: string) => void) => (v: string) => {
    set(v)
    setSolved(false)
  }

  return (
    <div className="not-prose my-8 space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <p className="flex items-center gap-2 text-lg font-semibold text-slate-800 dark:text-slate-100">
          <Sigma className="h-5 w-5 text-brand-600" /> Escribe tu ecuación <MathFormula formula="b^{x} = c" />
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-base font-medium text-slate-700 dark:text-slate-300">
              Base <MathFormula formula="b" />
            </span>
            <input value={bRaw} onChange={(e) => edit(setBRaw)(e.target.value)} inputMode="decimal" className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 font-mono text-2xl outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950" />
            <span className="text-sm text-slate-500">Positiva y distinta de 1. Acepta 2, 1.5 o 1/2.</span>
          </label>
          <label className="block">
            <span className="text-base font-medium text-slate-700 dark:text-slate-300">
              Resultado <MathFormula formula="c" />
            </span>
            <input value={cRaw} onChange={(e) => edit(setCRaw)(e.target.value)} inputMode="decimal" className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 font-mono text-2xl outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950" />
            <span className="text-sm text-slate-500">Cualquier número: prueba también con uno negativo.</span>
          </label>
        </div>

        <div className="mt-5 rounded-xl bg-slate-50 py-3 text-center dark:bg-slate-800/60">
          <MathFormula formula={equation} display className="text-3xl" />
        </div>

        {problem ? (
          <p className="mt-4 flex gap-2 rounded-xl bg-amber-50 p-3 text-base text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" /> <span><RichText text={problem} /></span>
          </p>
        ) : (
          <button onClick={solve} disabled={solved} className="mt-4 w-full rounded-xl bg-brand-600 py-3 text-base font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
            {solved ? 'Solución abajo' : 'Resolver paso a paso'}
          </button>
        )}

        <div className="mt-5">
          <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Ejemplos para probar</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {PRESETS.map((p) => {
              const pb = parseNum(p.b)!
              const pc = parseNum(p.c)!
              return (
                <button key={`${p.b}|${p.c}`} type="button" onClick={() => { setBRaw(p.b); setCRaw(p.c); setSolved(false) }} title={p.tipo} className="rounded-xl border border-slate-200 px-3 py-2 hover:border-brand-500 hover:bg-brand-50 dark:border-slate-700 dark:hover:bg-slate-800">
                  <MathFormula formula={`${baseTex(pb)}^{x} = ${pc.tex}`} className="text-base" />
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {solved && !problem && (
        <ol className="space-y-3">
          {steps.map((s, i) => (
            <li key={i} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="flex items-center gap-3 text-base font-semibold text-slate-800 dark:text-slate-100">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-700 dark:bg-brand-500/10">{i + 1}</span>
                {s.title}
              </p>
              <div className="mt-2 rounded-xl bg-slate-50 py-2 dark:bg-slate-800/60">
                <MathFormula formula={s.tex} display className="text-xl" />
              </div>
              {s.note && (
                <p className="mt-2 text-base leading-relaxed text-slate-600 dark:text-slate-400">
                  <RichText text={s.note} />
                </p>
              )}
            </li>
          ))}
          {verdict && (
            <li className={`flex items-center gap-3 rounded-2xl border-2 p-4 ${verdict.kind === 'none' ? 'border-rose-300 bg-rose-50 dark:bg-rose-500/10' : 'border-emerald-400 bg-emerald-50 dark:bg-emerald-500/10'}`}>
              {verdict.kind === 'none' ? <AlertTriangle className="h-6 w-6 text-rose-600" /> : <CheckCircle2 className="h-6 w-6 text-emerald-600" />}
              <span className="text-sm font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                {verdict.kind === 'exact' ? 'Solución exacta' : verdict.kind === 'approx' ? 'Solución' : 'Conclusión'}
              </span>
              <MathFormula formula={verdict.tex} className="text-2xl" />
            </li>
          )}
        </ol>
      )}
    </div>
  )
}
