import { Award, CheckCircle2, RotateCcw, XCircle } from 'lucide-react'
import { Children, isValidElement, useState, type ReactElement, type ReactNode } from 'react'
import MathFormula from '../MathFormula'
import RichText from '../RichText'
import { useTrack } from '../../lib/tracking'

type QuestionProps = { enunciado: string; formula?: string; opciones: string[]; correcta: number; children?: ReactNode }

/** Una pregunta de <PracticeQuiz>. Su contenido (hijos) es la explicación. */
export function Pregunta(_: QuestionProps) {
  return null
}

/**
 * Práctica autocalificada en el navegador, como en el v1.
 * En la fase 2 se reemplaza por el motor de quices con nota guardada en la API.
 */
export default function PracticeQuiz({ id, children }: { id: string; children: ReactNode }) {
  const questions = Children.toArray(children)
    .filter((c): c is ReactElement<QuestionProps> => isValidElement(c) && c.type === Pregunta)
    .map((c) => c.props)
  const [current, setCurrent] = useState(0)
  const [choice, setChoice] = useState<number | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)
  const track = useTrack()

  const q = questions[current]
  if (!q) return null

  const submit = () => {
    if (choice === null) return
    setSubmitted(true)
    if (choice === q.correcta) setScore((s) => s + 1)
  }
  const next = () => {
    if (current + 1 < questions.length) {
      setCurrent(current + 1)
      setChoice(null)
      setSubmitted(false)
    } else {
      setDone(true)
      track({ kind: 'complete', meta: { component: 'practice-quiz', id, score, total: questions.length } })
    }
  }
  const reset = () => {
    setCurrent(0)
    setChoice(null)
    setSubmitted(false)
    setScore(0)
    setDone(false)
  }

  if (done) {
    return (
      <div className="not-prose my-6 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <Award className="mx-auto h-10 w-10 text-brand-600" />
        <p className="mt-3 text-2xl font-bold text-slate-800 dark:text-slate-100">
          {score} de {questions.length}
        </p>
        <p className="mt-1 text-slate-500">{score === questions.length ? '¡Dominas la definición!' : 'Repasa las explicaciones y vuelve a intentarlo.'}</p>
        <button onClick={reset} className="mt-5 inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
          <RotateCcw className="h-4 w-4" /> Intentar de nuevo
        </button>
      </div>
    )
  }

  return (
    <div className="not-prose my-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500">
        <span>Pregunta {current + 1} de {questions.length}</span>
        <span className="text-brand-600">Aciertos: {score}</span>
      </div>
      <div className="mt-2 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800">
        <div className="h-1.5 rounded-full bg-brand-600 transition-all" style={{ width: `${((current + (submitted ? 1 : 0)) / questions.length) * 100}%` }} />
      </div>
      <p className="mt-5 font-medium text-slate-800 dark:text-slate-100"><RichText text={q.enunciado} /></p>
      {q.formula && <MathFormula formula={q.formula} display className="my-4 text-xl" />}
      <div className="mt-4 space-y-2">
        {q.opciones.map((op, i) => {
          const state = !submitted
            ? choice === i
              ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10'
              : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'
            : i === q.correcta
              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10'
              : choice === i
                ? 'border-rose-400 bg-rose-50 dark:bg-rose-500/10'
                : 'border-slate-200 opacity-60 dark:border-slate-700'
          return (
            <button key={i} type="button" disabled={submitted} onClick={() => setChoice(i)} className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition ${state}`}>
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{String.fromCharCode(65 + i)}</span>
              <MathFormula formula={op} />
            </button>
          )
        })}
      </div>
      {submitted && (
        <div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 dark:bg-slate-800/60 dark:text-slate-300 [&_p]:my-1">
          <p className={`flex items-center gap-2 font-semibold ${choice === q.correcta ? 'text-emerald-700' : 'text-rose-700'}`}>
            {choice === q.correcta ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
            {choice === q.correcta ? 'Correcto' : 'Incorrecto'}
          </p>
          {q.children}
        </div>
      )}
      <div className="mt-5 flex justify-end">
        {!submitted ? (
          <button onClick={submit} disabled={choice === null} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-40">
            Enviar respuesta
          </button>
        ) : (
          <button onClick={next} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
            {current + 1 < questions.length ? 'Siguiente' : 'Ver resultado'}
          </button>
        )}
      </div>
    </div>
  )
}
