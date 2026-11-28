import { ChevronDown } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import MathFormula from '../MathFormula'
import { useTrack } from '../../lib/tracking'

type Props = {
  titulo: string
  /** Dato o función dados (LaTeX). */
  dado?: string
  /** Lo que se pide (LaTeX). */
  hallar?: string
  /** Respuesta final (LaTeX). */
  resultado?: string
  /** Los pasos van como hijos, en Markdown con fórmulas. */
  children: ReactNode
}

/** Ejemplo resuelto plegable: el estudiante intenta primero y luego abre la solución. */
export default function Ejemplo({ titulo, dado, hallar, resultado, children }: Props) {
  const [open, setOpen] = useState(false)
  const track = useTrack()

  const toggle = () => {
    if (!open) track({ kind: 'interact', meta: { component: 'ejemplo', titulo } })
    setOpen(!open)
  }

  return (
    <div className="not-prose my-3 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <button type="button" onClick={toggle} className="flex w-full items-start gap-3 p-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50">
        <div className="flex-1 space-y-1">
          <p className="font-semibold text-slate-800 dark:text-slate-100">{titulo}</p>
          {(dado || hallar) && (
            <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600 dark:text-slate-400">
              {dado && <span>Dado: <MathFormula formula={dado} /></span>}
              {hallar && <span>Hallar: <MathFormula formula={hallar} /></span>}
            </p>
          )}
        </div>
        <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-brand-600">
          {open ? 'Ocultar' : 'Ver solución'} <ChevronDown className={`h-4 w-4 transition ${open ? 'rotate-180' : ''}`} />
        </span>
      </button>
      {open && (
        <div className="border-t border-slate-100 px-4 pb-4 pt-3 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:text-slate-300 [&_li]:my-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-2">
          {children}
          {resultado && (
            <div className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-200">
              <span className="mr-2 text-xs font-semibold uppercase tracking-wide">Resultado</span>
              <MathFormula formula={resultado} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
