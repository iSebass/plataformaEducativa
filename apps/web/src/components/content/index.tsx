import type { MDXComponents } from 'mdx/types'
import type { ReactNode } from 'react'
import { sectionId, textOf } from '../../lib/sections'
import { M } from '../MathFormula'
import Callout from './Callout'
import DefinitionExplorer from './DefinitionExplorer'
import Ejemplo from './Ejemplo'
import ExponentialSolver from './ExponentialSolver'
import LogGraphExplorer from './LogGraphExplorer'
import LogCalculator from './LogCalculator'
import PracticeQuiz, { Pregunta } from './PracticeQuiz'
import PropertiesExplorer from './PropertiesExplorer'
import QuickCheck from './QuickCheck'
import Taller from './Taller'
import Video from './Video'

/** Componentes disponibles en cualquier guía MDX, sin importarlos. */
export const mdxComponents: MDXComponents = {
  // Cada ## título es una sección que el seguimiento de estudio puede marcar como vista.
  h2: ({ children }: { children?: ReactNode }) => (
    <h2 id={sectionId(textOf(children))} className="scroll-mt-24">
      {children}
    </h2>
  ),
  Callout,
  DefinitionExplorer,
  Ejemplo,
  ExponentialSolver,
  LogCalculator,
  LogGraphExplorer,
  M,
  PracticeQuiz,
  Pregunta,
  PropertiesExplorer,
  QuickCheck,
  Taller,
  Video,
}
