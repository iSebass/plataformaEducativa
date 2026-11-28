import { AlertTriangle, Info } from 'lucide-react'
import type { ReactNode } from 'react'

export default function Callout({ tipo = 'nota', titulo, children }: { tipo?: 'nota' | 'importante'; titulo?: string; children: ReactNode }) {
  const important = tipo === 'importante'
  const Icon = important ? AlertTriangle : Info
  return (
    <aside className={`not-prose my-6 rounded-2xl border p-4 ${important ? 'border-amber-300 bg-amber-50 dark:border-amber-500/40 dark:bg-amber-500/10' : 'border-brand-100 bg-brand-50 dark:border-brand-500/30 dark:bg-brand-500/10'}`}>
      <div className="flex gap-3">
        <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${important ? 'text-amber-600' : 'text-brand-600'}`} />
        <div className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300 [&_p]:m-0">
          {titulo && <p className="font-semibold text-slate-900 dark:text-slate-100">{titulo}</p>}
          {children}
        </div>
      </div>
    </aside>
  )
}
