import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ErrorBox, Loading } from '../components/States'
import type { CourseDetail } from '../lib/api'
import { useApi } from '../lib/useApi'

type Cell = { resource: string; opened: boolean; minutes: number; progress: number; last_seen: string | null }
type Summary = {
  guides: { slug: string; title: string; sections: number }[]
  students: { student: { id: number; name: string; code: string }; guides: Cell[] }[]
}

const when = new Intl.DateTimeFormat('es-CO', { dateStyle: 'short', timeStyle: 'short' })

function cellStyle(c: Cell) {
  if (!c.opened) return 'bg-slate-100 text-slate-400 dark:bg-slate-800/60'
  if (c.progress >= 0.8) return 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200'
  if (c.progress >= 0.4) return 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200'
  return 'bg-rose-100 text-rose-900 dark:bg-rose-500/20 dark:text-rose-200'
}

/** Mapa de calor: estudiantes × guías, con % de secciones vistas y minutos activos. */
export default function StudySummaryPage() {
  const { slug = '' } = useParams()
  const course = useApi<CourseDetail>(`/api/courses/${slug}/`)
  const [group, setGroup] = useState('')
  const summary = useApi<Summary>(`/api/courses/${slug}/study-summary/${group ? `?group=${group}` : ''}`)

  if (course.loading || summary.loading) return <Loading />
  if (course.error || summary.error) return <ErrorBox message={(course.error ?? summary.error)!} />
  const data = summary.data!

  return (
    <div className="space-y-6">
      <div>
        <Link to={`/cursos/${slug}`} className="text-sm text-slate-500 hover:text-brand-600">← {course.data?.name}</Link>
        <h1 className="mt-4 text-3xl font-bold tracking-tight">Seguimiento de estudio</h1>
        <p className="mt-1 text-slate-500">Porcentaje de secciones vistas y minutos activos por guía.</p>
      </div>
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <select value={group} onChange={(e) => setGroup(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
          <option value="">Todos los grupos</option>
          {course.data?.groups?.map((g) => (
            <option key={g.id} value={g.id}>{g.period} · G{g.number}</option>
          ))}
        </select>
        <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded bg-emerald-200" /> 80 % o más</span>
        <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded bg-amber-200" /> 40–79 %</span>
        <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded bg-rose-200" /> menos de 40 %</span>
        <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded bg-slate-200" /> no la abrió</span>
      </div>
      {data.students.length === 0 ? (
        <p className="text-slate-500">No hay estudiantes inscritos en este grupo.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left dark:border-slate-800">
                <th className="sticky left-0 bg-white p-3 font-semibold dark:bg-slate-900">Estudiante</th>
                {data.guides.map((g) => (
                  <th key={g.slug} className="min-w-36 p-3 font-semibold">{g.title}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.students.map((row) => (
                <tr key={row.student.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                  <td className="sticky left-0 bg-white p-3 dark:bg-slate-900">
                    <p className="font-medium">{row.student.name}</p>
                    <p className="text-xs text-slate-500">{row.student.code}</p>
                  </td>
                  {row.guides.map((c) => (
                    <td key={c.resource} className="p-2">
                      <div className={`rounded-lg px-3 py-2 ${cellStyle(c)}`} title={c.last_seen ? `Última vez: ${when.format(new Date(c.last_seen))}` : 'Sin visitas'}>
                        {c.opened ? (
                          <>
                            <p className="font-semibold">{Math.round(c.progress * 100)} %</p>
                            <p className="text-xs opacity-80">{c.minutes} min</p>
                          </>
                        ) : (
                          <p className="text-xs">—</p>
                        )}
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
