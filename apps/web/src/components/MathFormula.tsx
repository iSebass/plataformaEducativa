import katex from 'katex'
import { useMemo } from 'react'

/** Fórmula LaTeX con KaTeX. `display` la centra en su propia línea. */
export default function MathFormula({ formula, display = false, className = '' }: { formula: string; display?: boolean; className?: string }) {
  const html = useMemo(
    () => katex.renderToString(formula, { displayMode: display, throwOnError: false, output: 'html' }),
    [formula, display],
  )
  return <span className={`${display ? 'block' : 'inline-block align-middle'} max-w-full overflow-x-auto ${className}`} dangerouslySetInnerHTML={{ __html: html }} />
}

/** Atajo para usar dentro de MDX o de componentes: <M>{"\\log_2 8"}</M> */
export function M({ children }: { children: string }) {
  return <MathFormula formula={children} />
}
