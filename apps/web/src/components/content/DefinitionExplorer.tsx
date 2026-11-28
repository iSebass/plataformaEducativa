import { useRef, useState } from 'react'
import MathFormula from '../MathFormula'
import { useTrack } from '../../lib/tracking'

function fmt(n: number) {
  return Number.isInteger(n) ? String(n) : n.toFixed(4).replace(/0+$/, '')
}

/** Visualizador de log_b(x) = y ⇔ b^y = x con deslizadores (migrado del v1). */
export default function DefinitionExplorer() {
  const [base, setBase] = useState(2)
  const [exp, setExp] = useState(3)
  const track = useTrack()
  const reported = useRef(false)
  const result = Math.pow(base, exp)

  const touch = () => {
    if (!reported.current) {
      reported.current = true
      track({ kind: 'interact', meta: { component: 'definition-explorer' } })
    }
  }

  return (
    <div className="not-prose my-6 grid gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-2 dark:border-slate-800 dark:bg-slate-900">
      <div className="space-y-5">
        <label className="block">
          <span className="flex justify-between text-sm font-medium text-slate-700 dark:text-slate-300">
            Base (b) <span className="font-mono text-brand-600">{base}</span>
          </span>
          <input type="range" min={2} max={10} value={base} onChange={(e) => { setBase(+e.target.value); touch() }} className="mt-2 w-full accent-brand-600" />
        </label>
        <label className="block">
          <span className="flex justify-between text-sm font-medium text-slate-700 dark:text-slate-300">
            Exponente (y) <span className="font-mono text-brand-600">{exp}</span>
          </span>
          <input type="range" min={-2} max={6} value={exp} onChange={(e) => { setExp(+e.target.value); touch() }} className="mt-2 w-full accent-brand-600" />
        </label>
      </div>
      <div className="space-y-3">
        <div className="rounded-xl bg-slate-50 p-3 text-center dark:bg-slate-800/60">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Forma exponencial</p>
          <MathFormula formula={`${base}^{${exp}} = ${fmt(result)}`} display />
        </div>
        <div className="rounded-xl bg-brand-50 p-3 text-center dark:bg-brand-500/10">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">Forma logarítmica</p>
          <MathFormula formula={`\\log_{${base}}(${fmt(result)}) = ${exp}`} display />
        </div>
      </div>
    </div>
  )
}
