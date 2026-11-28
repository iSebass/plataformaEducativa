import { BarChart3, CalendarClock, FileText, FlaskConical, ListChecks, PenLine } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { ErrorBox, Loading } from '../components/States'
import type { CourseDetail, Resource } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useApi } from '../lib/useApi'

const KIND = {
  guide: { label: 'Guía', icon: FileText },
  quiz: { label: 'Quiz', icon: ListChecks },
  exam: { label: 'Evaluación', icon: PenLine },
  lab: { label: 'Laboratorio', icon: FlaskConical },
} as const

const dateFmt = new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium' })

export default function CoursePage() {
  const { slug = '' } = useParams()
  const { user } = useAuth()
  const { data, error, loading } = useApi<CourseDetail>(`/api/courses/${slug}/`)

  if (loading) return <Loading />
  if (error || !data) return <ErrorBox message={error ?? 'Curso no encontrado.'} />

  const units = new Map<string, Resource[]>()
  for (const r of data.resources) units.set(r.unit || 'General', [...(units.get(r.unit || 'General') ?? []), r])

  return (
    <div className="space-y-8">
      <div>
        <Link to="/" className="text-sm text-slate-500 hover:text-brand-600">← Mis cursos</Link>
        <p className="mt-4 text-sm font-medium text-brand-600">{data.institution}</p>
        <h1 className="text-3xl font-bold tracking-tight">{data.name}</h1>
      </div>

      {user?.is_teacher && data.groups && (
        <section className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <span className="text-sm font-semibold">Grupos:</span>
          {data.groups.length === 0 && <span className="text-sm text-slate-500">ninguno todavía (créalos en el administrador)</span>}
          {data.groups.map((g) => (
            <span key={g.id} className="rounded-full bg-slate-100 px-3 py-1 text-sm dark:bg-slate-800">
              {g.period} · G{g.number} · {g.students} estudiantes
            </span>
          ))}
          <Link to={`/cursos/${slug}/seguimiento`} className="ml-auto inline-flex items-center gap-2 rounded-lg bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-700">
            <BarChart3 className="h-4 w-4" /> Seguimiento de estudio
          </Link>
        </section>
      )}

      {data.resources.length === 0 && <p className="text-slate-500">Aún no hay contenido publicado en este curso.</p>}

      {[...units.entries()].map(([unit, items]) => (
        <section key={unit} className="space-y-3">
          <h2 className="text-lg font-semibold">{unit}</h2>
          <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            {items.map((r) => {
              const kind = KIND[r.kind]
              const Icon = kind.icon
              const future = r.publish_at && new Date(r.publish_at) > new Date()
              return (
                <Link key={r.slug} to={`/cursos/${slug}/${r.slug}`} className="flex items-center gap-4 p-4 transition hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <div className="rounded-xl bg-brand-50 p-2.5 text-brand-700 dark:bg-brand-500/10 dark:text-brand-500">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{r.title}</p>
                    <p className="text-xs text-slate-500">{kind.label} · {r.sections.length} secciones</p>
                  </div>
                  {future && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 dark:bg-amber-500/10">
                      <CalendarClock className="h-3.5 w-3.5" /> Se publica el {dateFmt.format(new Date(r.publish_at!))}
                    </span>
                  )}
                </Link>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
