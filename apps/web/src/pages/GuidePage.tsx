import type { MDXProps } from 'mdx/types'
import { useEffect, useRef, useState, type ComponentType } from 'react'
import { Link, useParams } from 'react-router-dom'
import { mdxComponents } from '../components/content'
import { ErrorBox, Loading } from '../components/States'
import type { Resource } from '../lib/api'
import { useAuth } from '../lib/auth'
import { loadGuide } from '../lib/content'
import { TrackingProvider } from '../lib/tracking'
import { useApi } from '../lib/useApi'

export default function GuidePage() {
  const { slug = '', resource = '' } = useParams()
  const { user } = useAuth()
  const meta = useApi<Resource>(`/api/courses/${slug}/resources/${resource}/`)
  const [Guide, setGuide] = useState<ComponentType<MDXProps> | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const article = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!meta.data) return
    const pending = loadGuide(meta.data.source_path)
    if (!pending) {
      setLoadError('No se encontró el archivo de esta guía. Ejecuta sync_content y recarga.')
      return
    }
    pending.then((m) => setGuide(() => m.default)).catch(() => setLoadError('No se pudo cargar la guía.'))
  }, [meta.data])

  if (meta.loading) return <Loading />
  if (meta.error) return <ErrorBox message={meta.error} />
  if (loadError) return <ErrorBox message={loadError} />
  if (!Guide || !meta.data) return <Loading label="Cargando la guía…" />

  return (
    <TrackingProvider course={slug} resource={resource} enabled={!user?.is_teacher} container={article}>
      <div className="mx-auto max-w-3xl">
        <Link to={`/cursos/${slug}`} className="text-sm text-slate-500 hover:text-brand-600">← Volver al curso</Link>
        <p className="mt-6 text-sm font-medium text-brand-600">{meta.data.unit}</p>
        <article ref={article} className="prose prose-slate mt-1 max-w-none dark:prose-invert prose-headings:tracking-tight prose-h1:text-3xl prose-a:text-brand-600">
          <Guide components={mdxComponents} />
        </article>
      </div>
    </TrackingProvider>
  )
}
