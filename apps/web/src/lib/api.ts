export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

function cookie(name: string): string {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
  return match ? decodeURIComponent(match[1]) : ''
}

type Options = { method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'; body?: unknown; keepalive?: boolean }

/** Llamada a la API de Django: misma sesión, token CSRF en cada escritura. */
export async function api<T>(path: string, { method = 'GET', body, keepalive }: Options = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (method !== 'GET') {
    headers['Content-Type'] = 'application/json'
    headers['X-CSRFToken'] = cookie('csrftoken')
  }
  const res = await fetch(path, {
    method,
    headers,
    credentials: 'same-origin',
    body: body === undefined ? undefined : JSON.stringify(body),
    keepalive,
  })
  if (res.status === 204) return undefined as T
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(data.detail ?? 'No se pudo completar la solicitud.', res.status)
  return data as T
}

export type User = {
  id: number
  email: string
  first_name: string
  last_name: string
  full_name: string
  role: 'admin' | 'teacher' | 'student'
  is_teacher: boolean
}

export type Course = { slug: string; code: string; name: string; description: string; institution: string }

export type Resource = {
  slug: string
  kind: 'guide' | 'quiz' | 'exam' | 'lab'
  title: string
  unit: string
  order: number
  publish_at: string | null
  sections: string[]
  source_path: string
}

export type Group = { id: number; period: string; number: string; is_active: boolean; students: number }

export type CourseDetail = Course & { resources: Resource[]; groups?: Group[] }
