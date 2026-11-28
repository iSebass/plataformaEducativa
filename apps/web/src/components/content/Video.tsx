import { PlayCircle } from 'lucide-react'

export default function Video({ youtube, titulo }: { youtube: string; titulo?: string }) {
  return (
    <figure className="not-prose my-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="aspect-video">
        <iframe
          className="h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${youtube}`}
          title={titulo ?? 'Clase en video'}
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      </div>
      {titulo && (
        <figcaption className="flex items-center gap-2 px-4 py-3 text-sm text-slate-600 dark:text-slate-400">
          <PlayCircle className="h-4 w-4 text-brand-600" /> {titulo}
        </figcaption>
      )}
    </figure>
  )
}
