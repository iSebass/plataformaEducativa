import { GraduationCap, LogOut, Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { useAuth } from '../lib/auth'

function useTheme() {
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem('theme') === 'dark'
    } catch {
      return false
    }
  })
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    try {
      localStorage.setItem('theme', dark ? 'dark' : 'light')
    } catch {
      /* almacenamiento no disponible */
    }
  }, [dark])
  return [dark, () => setDark((d) => !d)] as const
}

export default function Layout() {
  const { user, logout } = useAuth()
  const [dark, toggle] = useTheme()

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <GraduationCap className="h-6 w-6 text-brand-600" />
            <span>
              iSebas <span className="text-brand-600">Portal EDU</span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            {user && (
              <span className="hidden text-sm text-slate-500 sm:inline">
                {user.full_name || user.email}
                {user.is_teacher && <span className="ml-2 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700 dark:bg-brand-500/10">Docente</span>}
              </span>
            )}
            <button onClick={toggle} aria-label="Cambiar tema" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
              {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            {user && (
              <button onClick={logout} aria-label="Cerrar sesión" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
                <LogOut className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}
