import { Download, ExternalLink, FileText } from 'lucide-react'
import { useTrack } from '../../lib/tracking'

export default function Taller({ href, titulo, archivo }: { href: string; titulo: string; archivo?: string }) {
  const track = useTrack()
  const onUse = (action: string) => track({ kind: 'interact', meta: { component: 'taller', action } })
  return (
    <div className="not-prose my-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
      <div className="rounded-xl bg-brand-50 p-3 text-brand-700 dark:bg-brand-500/10 dark:text-brand-500">
        <FileText className="h-6 w-6" />
      </div>
      <div className="flex-1">
        <p className="font-semibold text-slate-800 dark:text-slate-100">{titulo}</p>
        <p className="text-sm text-slate-500">Taller en PDF para resolver y entregar según indique el docente.</p>
      </div>
      <div className="flex gap-2">
        <a href={href} target="_blank" rel="noreferrer" onClick={() => onUse('abrir')} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
          <ExternalLink className="h-4 w-4" /> Abrir
        </a>
        <a href={href} download={archivo} onClick={() => onUse('descargar')} className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-2 text-sm font-medium text-white hover:bg-brand-700">
          <Download className="h-4 w-4" /> Descargar
        </a>
      </div>
    </div>
  )
}
