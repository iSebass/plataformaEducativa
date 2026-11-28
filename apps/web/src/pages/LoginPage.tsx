import { GraduationCap } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'

export default function LoginPage() {
  const { user, login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/" replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await login(email, password)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 via-white to-sky-50 px-4 font-sans dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
      <form onSubmit={submit} className="w-full max-w-sm space-y-5 rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-brand-600/5 dark:border-slate-800 dark:bg-slate-900">
        <div className="text-center">
          <GraduationCap className="mx-auto h-10 w-10 text-brand-600" />
          <h1 className="mt-3 text-xl font-bold text-slate-900 dark:text-slate-100">iSebas Portal EDU</h1>
          <p className="text-sm text-slate-500">Ingresa con tu correo institucional</p>
        </div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          Correo
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950" />
        </label>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          Contraseña
          <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-950" />
        </label>
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <button disabled={busy} className="w-full rounded-lg bg-brand-600 py-2.5 font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
          {busy ? 'Ingresando…' : 'Ingresar'}
        </button>
        {import.meta.env.DEV && (
          <p className="text-center text-xs text-slate-400">
            Desarrollo: estudiante@demo.local · demo-portal-2027
          </p>
        )}
      </form>
    </div>
  )
}
