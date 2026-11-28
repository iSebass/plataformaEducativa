import type { ComponentType } from 'react'
import type { MDXProps } from 'mdx/types'

type GuideModule = { default: ComponentType<MDXProps> }

// Todas las guías del repositorio, cargadas bajo demanda (un archivo por guía).
const guides = import.meta.glob<GuideModule>('../../../../content/**/*.mdx')

/** Busca la guía por la ruta que la API registró al sincronizar el contenido. */
export function loadGuide(sourcePath: string): Promise<GuideModule> | null {
  const normalized = sourcePath.replace(/\\/g, '/')
  const key = Object.keys(guides).find((k) => k.endsWith(`/content/${normalized}`))
  return key ? guides[key]() : null
}
