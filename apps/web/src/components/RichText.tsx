import { Fragment } from 'react'
import MathFormula from './MathFormula'

// $...$ es fórmula; \$ es un signo de pesos literal (el fallo del v1 con "$5000").
const TOKEN = /(?<!\\)\$((?:\\\$|[^$])+?)(?<!\\)\$/g

/** Texto corto con fórmulas en línea, para textos generados en código (no para MDX). */
export default function RichText({ text }: { text: string }) {
  const parts: Array<{ math: boolean; value: string }> = []
  let last = 0
  for (const match of text.matchAll(TOKEN)) {
    const index = match.index ?? 0
    if (index > last) parts.push({ math: false, value: text.slice(last, index) })
    parts.push({ math: true, value: match[1] })
    last = index + match[0].length
  }
  if (last < text.length) parts.push({ math: false, value: text.slice(last) })
  return (
    <>
      {parts.map((p, i) => (
        <Fragment key={i}>{p.math ? <MathFormula formula={p.value} /> : p.value.replace(/\\\$/g, '$')}</Fragment>
      ))}
    </>
  )
}
