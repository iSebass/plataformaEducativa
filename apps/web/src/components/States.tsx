export function Loading({ label = 'Cargando…' }: { label?: string }) {
  return <p className="py-16 text-center text-sm text-slate-500">{label}</p>
}

export function ErrorBox({ message }: { message: string }) {
  return <p className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">{message}</p>
}
