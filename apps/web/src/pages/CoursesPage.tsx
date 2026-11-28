import { BookOpen, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ErrorBox, Loading } from '../components/States'
import type { Course } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useApi } from '../lib/useApi'

export default function CoursesPage() {
  const { user } = useAuth()
  const { data, error, loading } = useApi<Course[]>('/api/courses/')

  if (loading) return <Loading />
  if (error) return <ErrorBox message={error} />

  const byInstitution = new Map<string, Course[]>()
  for (const c of data ?? []) byInstitution.set(c.institution, [...(byInstitution.get(c.institution) ?? []), c])

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Hola, {user?.first_name || 'bienvenido'}</h1>
        <p className="mt-1 text-slate-500">{user?.is_teacher ? 'Todos tus cursos.' : 'Tus cursos de este periodo.'}</p>
      </div>
      {byInstitution.size === 0 && <p className="text-slate-500">Todavía no estás inscrito en ningún curso.</p>}
      {[...byInstitution.entries()].map(([institution, courses]) => (
        <section key={institution} className="space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">{institution}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((c) => (
              <Link key={c.slug} to={`/cursos/${c.slug}`} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
                <BookOpen className="h-6 w-6 text-brand-600" />
                <p className="mt-3 font-semibold">{c.name}</p>
                <p className="mt-1 flex items-center gap-1 text-sm text-slate-500 group-hover:text-brand-600">
                  Entrar <ChevronRight className="h-4 w-4" />
                </p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
