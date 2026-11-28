import { CheckCircle2, XCircle } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import MathFormula from '../MathFormula'
import RichText from '../RichText'
import { useTrack } from '../../lib/tracking'

type Props = {
  id: string
  pregunta: string
  formula?: string
  /** Opciones en LaTeX. */
  opciones: string[]
  correcta: number
  /** Retroalimentación si acierta (Markdown con fórmulas, como hijo del componente). */
  children?: ReactNode
  pista?: string
  /** Si es true, las opciones son texto y no LaTeX. */
  texto?: boolean
}

/** Ejercicio de calentamiento: se puede reintentar y no cuenta para la nota. */
export default function QuickCheck({ id, pregunta, formula, opciones, correcta, children, pista, texto = false }: Props) {
  const [choice, setChoice] = useState<number | null>(null)
  const track = useTrack()
  const correct = choice === correcta

  const choose = (i: number) => {
    setChoice(i)
    track({ kind: 'interact', meta: { component: 'quick-check', id, correct: i === correcta } })
  }

  return (
    <div className="not-prose my-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">Calentamiento</p>
      <p className="mt-1 font-medium text-slate-800 dark:text-slate-100"><RichText text={pregunta} /></p>
      {formula && <MathFormula formula={formula} display className="my-3 text-lg" />}
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {opciones.map((op, i) => {
          const picked = choice === i
          const style = !picked
            ? 'border-slate-200 hover:border-brand-500 hover:bg-brand-50 dark:border-slate-700 dark:hover:bg-slate-800'
            : i === correcta
              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10'
              : 'border-rose-400 bg-rose-50 dark:bg-rose-500/10'
          return (
            <button key={i} type="button" onClick={() => choose(i)} className={`rounded-xl border px-3 py-2 transition ${style}`}>
              {texto ? <span className="text-sm">{op}</span> : <MathFormula formula={op} />}
            </button>
          )
        })}
      </div>
      {choice !== null && (
        <div className={`mt-4 flex gap-2 text-sm leading-relaxed ${correct ? 'text-emerald-800 dark:text-emerald-300' : 'text-rose-800 dark:text-rose-300'}`}>
          {correct ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0" />}
          <div className="[&_p]:m-0">{correct ? <><strong>¡Correcto!</strong> {children}</> : <><strong>Todavía no.</strong> {pista ?? 'Revisa la definición e inténtalo de nuevo.'}</>}</div>
        </div>
      )}
    </div>
  )
}
