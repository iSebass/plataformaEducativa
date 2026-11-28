import { useRef, useState } from 'react'
import MathFormula from '../MathFormula'
import RichText from '../RichText'
import { useTrack } from '../../lib/tracking'

type Prop = 'producto' | 'cociente' | 'potencia' | 'cambio-base'

const PROPS: { id: Prop; label: string }[] = [
  { id: 'producto', label: 'Producto' },
  { id: 'cociente', label: 'Cociente' },
  { id: 'potencia', label: 'Potencia' },
  { id: 'cambio-base', label: 'Cambio de base' },
]

const isInt = (v: number) => Math.abs(v - Math.round(v)) < 1e-9
const fmt = (v: number) => (isInt(v) ? String(Math.round(v)) : v.toFixed(4))
const log = (x: number, b: number) => Math.log(x) / Math.log(b)

function Slider({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="flex justify-between text-sm font-medium text-slate-700 dark:text-slate-300">
        {label} <span className="font-mono text-brand-600">{value}</span>
      </span>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(+e.target.value)} className="mt-2 w-full accent-brand-600" />
    </label>
  )
}

/** Explorador de las propiedades de los logaritmos (migrado del v1). */
export default function PropertiesExplorer({ inicial = 'producto' }: { inicial?: Prop }) {
  const [prop, setProp] = useState<Prop>(inicial)
  const [b, setB] = useState(2)
  const [m, setM] = useState(4)
  const [n, setN] = useState(8)
  const [k, setK] = useState(3)
  const [a, setA] = useState(16)
  const track = useTrack()
  const reported = useRef(false)
  const touch = <T,>(set: (v: T) => void) => (v: T) => {
    set(v)
    if (!reported.current) {
      reported.current = true
      track({ kind: 'interact', meta: { component: 'properties-explorer' } })
    }
  }

  let view: { formula: string; left: string; right: string; desc: string }
  if (prop === 'producto') {
    const total = log(m * n, b), lm = log(m, b), ln = log(n, b)
    const eq = isInt(total) && isInt(lm) && isInt(ln) ? '=' : '\\approx'
    view = {
      formula: '\\log_{b}(M \\cdot N) = \\log_{b}(M) + \\log_{b}(N)',
      left: `\\log_{${b}}(${m} \\cdot ${n}) = \\log_{${b}}(${m * n}) ${eq} ${fmt(total)}`,
      right: `\\log_{${b}}(${m}) + \\log_{${b}}(${n}) ${eq} ${fmt(lm)} + ${fmt(ln)} = ${fmt(total)}`,
      desc: `Al multiplicar $M = ${m}$ por $N = ${n}$ obtenemos $${m * n}$. Sumar los logaritmos de cada factor da el mismo resultado.`,
    }
  } else if (prop === 'cociente') {
    const total = log(m / n, b), lm = log(m, b), ln = log(n, b)
    const eq = isInt(total) && isInt(lm) && isInt(ln) ? '=' : '\\approx'
    view = {
      formula: '\\log_{b}\\left(\\frac{M}{N}\\right) = \\log_{b}(M) - \\log_{b}(N)',
      left: `\\log_{${b}}\\left(\\frac{${m}}{${n}}\\right) = \\log_{${b}}(${fmt(m / n)}) ${eq} ${fmt(total)}`,
      right: `\\log_{${b}}(${m}) - \\log_{${b}}(${n}) ${eq} ${fmt(lm)} - ${fmt(ln)} = ${fmt(total)}`,
      desc: `Al dividir $M = ${m}$ entre $N = ${n}$ obtenemos $${fmt(m / n)}$. Restar los logaritmos da el mismo resultado.`,
    }
  } else if (prop === 'potencia') {
    const total = log(Math.pow(m, k), b), lm = log(m, b)
    const eq = isInt(total) && isInt(lm) ? '=' : '\\approx'
    const pow = Math.pow(m, k)
    view = {
      formula: '\\log_{b}(M^{k}) = k \\cdot \\log_{b}(M)',
      left: `\\log_{${b}}(${m}^{${k}}) = \\log_{${b}}(${isInt(pow) ? pow : pow.toFixed(4)}) ${eq} ${fmt(total)}`,
      right: `${k} \\cdot \\log_{${b}}(${m}) ${eq} ${k} \\cdot ${fmt(lm)} = ${fmt(k * lm)}`,
      desc: `El exponente $k = ${k}$ baja a multiplicar al logaritmo de $M = ${m}$. Elevar el argumento da lo mismo que multiplicar por el exponente.`,
    }
  } else {
    const la = Math.log10(a), lb = Math.log10(b)
    view = {
      formula: '\\log_{b}(a) = \\frac{\\log_{c}(a)}{\\log_{c}(b)}',
      left: `\\log_{${b}}(${a}) = ${fmt(log(a, b))}`,
      right: `\\frac{\\log_{10}(${a})}{\\log_{10}(${b})} = \\frac{${la.toFixed(4)}}{${lb.toFixed(4)}} \\approx ${(la / lb).toFixed(4)}`,
      desc: `Para calcular el logaritmo de $${a}$ en base $${b}$ pasamos a base $10$: se divide el logaritmo del argumento entre el de la base.`,
    }
  }

  return (
    <div className="not-prose my-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {PROPS.map((p) => (
          <button key={p.id} type="button" onClick={() => setProp(p.id)} className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${prop === p.id ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'}`}>
            {p.label}
          </button>
        ))}
      </div>
      <div className="mt-5 grid gap-6 md:grid-cols-2">
        <div className="space-y-3">
          <div className="rounded-xl bg-brand-50 p-3 text-center dark:bg-brand-500/10">
            <MathFormula formula={view.formula} display />
          </div>
          <div className="rounded-xl bg-slate-50 p-3 text-center dark:bg-slate-800/60">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Lado izquierdo</p>
            <MathFormula formula={view.left} display />
            <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Lado derecho (propiedad)</p>
            <MathFormula formula={view.right} display />
          </div>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            <RichText text={view.desc} />
          </p>
        </div>
        <div className="space-y-5">
          <Slider label="Base de los logaritmos (b)" value={b} min={2} max={10} onChange={touch(setB)} />
          {prop === 'producto' && (
            <>
              <Slider label="Factor M" value={m} min={1} max={16} onChange={touch(setM)} />
              <Slider label="Factor N" value={n} min={1} max={16} onChange={touch(setN)} />
            </>
          )}
          {prop === 'cociente' && (
            <>
              <Slider label="Dividendo M" value={m} min={1} max={32} onChange={touch(setM)} />
              <Slider label="Divisor N" value={n} min={1} max={16} onChange={touch(setN)} />
            </>
          )}
          {prop === 'potencia' && (
            <>
              <Slider label="Base del argumento M" value={m} min={2} max={10} onChange={touch(setM)} />
              <Slider label="Exponente k" value={k} min={-3} max={5} onChange={touch(setK)} />
            </>
          )}
          {prop === 'cambio-base' && <Slider label="Argumento (a)" value={a} min={2} max={32} onChange={touch(setA)} />}
        </div>
      </div>
    </div>
  )
}
