import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react'
import { api } from './api'

type StudyEvent = { kind: 'open' | 'heartbeat' | 'section' | 'interact' | 'complete'; section?: string; seconds?: number; meta?: Record<string, unknown> }
type Track = (event: StudyEvent) => void

const HEARTBEAT_MS = 30_000
const IDLE_MS = 60_000

const TrackingContext = createContext<Track>(() => {})

/** Los componentes interactivos avisan cuando el estudiante los usa. */
export function useTrack() {
  return useContext(TrackingContext)
}

/**
 * Registra el estudio de una guía: apertura, tiempo activo (pestaña visible y
 * actividad en el último minuto) y las secciones (## títulos) que llegaron a verse.
 */
export function TrackingProvider({
  course,
  resource,
  enabled,
  container,
  children,
}: {
  course: string
  resource: string
  enabled: boolean
  container: RefObject<HTMLElement | null>
  children: ReactNode
}) {
  const queue = useRef<StudyEvent[]>([])

  const flush = useMemo(
    () => (keepalive = false) => {
      if (!enabled || queue.current.length === 0) return
      const events = queue.current.splice(0, 50)
      api('/api/tracking/events/', { method: 'POST', body: { course, resource, events }, keepalive }).catch(() => {
        // Sin conexión: se pierde la señal, no la guía. No se reintenta para no duplicar tiempo.
      })
    },
    [course, resource, enabled],
  )

  useEffect(() => {
    if (!enabled) return
    let lastActivity = Date.now()
    const seen = new Set<string>()
    queue.current.push({ kind: 'open' })
    flush()

    const onActivity = () => {
      lastActivity = Date.now()
    }
    const activityEvents = ['mousemove', 'keydown', 'scroll', 'touchstart', 'click'] as const
    activityEvents.forEach((e) => window.addEventListener(e, onActivity, { passive: true }))

    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible' && Date.now() - lastActivity < IDLE_MS) {
        queue.current.push({ kind: 'heartbeat', seconds: HEARTBEAT_MS / 1000 })
      }
      flush()
    }, HEARTBEAT_MS)

    const onHide = () => {
      if (document.visibilityState === 'hidden') flush(true)
    }
    document.addEventListener('visibilitychange', onHide)

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id
          if (entry.isIntersecting && id && !seen.has(id)) {
            seen.add(id)
            queue.current.push({ kind: 'section', section: id })
          }
        }
      },
      { rootMargin: '0px 0px -40% 0px' },
    )
    // Espera un ciclo para que la guía (cargada bajo demanda) ya esté en pantalla.
    const attach = window.setTimeout(() => {
      container.current?.querySelectorAll('h2[id]').forEach((h) => observer.observe(h))
    }, 300)

    return () => {
      window.clearInterval(timer)
      window.clearTimeout(attach)
      activityEvents.forEach((e) => window.removeEventListener(e, onActivity))
      document.removeEventListener('visibilitychange', onHide)
      observer.disconnect()
      flush(true)
    }
  }, [enabled, flush, container])

  const track = useMemo<Track>(
    () => (event) => {
      if (!enabled) return
      queue.current.push(event)
      if (event.kind === 'complete') flush()
    },
    [enabled, flush],
  )

  return <TrackingContext.Provider value={track}>{children}</TrackingContext.Provider>
}
