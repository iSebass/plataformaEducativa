import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import mdx from '@mdx-js/rollup'
import remarkFrontmatter from 'remark-frontmatter'
import remarkMdxFrontmatter from 'remark-mdx-frontmatter'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'

const here = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(here, '../..')

export default defineConfig({
  plugins: [
    {
      enforce: 'pre',
      ...mdx({
        // remark-gfm activa las tablas con | y las listas de tareas.
        remarkPlugins: [remarkFrontmatter, remarkMdxFrontmatter, remarkGfm, remarkMath],
        rehypePlugins: [rehypeKatex],
      }),
    },
    react({ include: /\.(mdx|jsx|tsx|ts|js)$/ }),
    tailwindcss(),
    {
      // Vite solo vigila su propia carpeta; así detecta guías nuevas en /content sin reiniciar.
      name: 'vigilar-contenido',
      configureServer(server) {
        server.watcher.add(path.join(repoRoot, 'content'))
      },
    },
  ],
  server: {
    host: true,
    port: 5173,
    // Las guías viven en /content, fuera de esta carpeta.
    fs: { allow: [repoRoot] },
    // En Docker sobre Windows los cambios de archivos solo se detectan por sondeo.
    watch: process.env.VITE_POLLING ? { usePolling: true, interval: 300 } : undefined,
    proxy: {
      '/api': { target: process.env.API_URL ?? 'http://127.0.0.1:8000', changeOrigin: true },
    },
  },
})
