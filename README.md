# iSebas Portal EDU v2

Plataforma para los cursos de Juan Sebastián Correa en Univalle Tuluá y UCEVA: guías interactivas, seguimiento de estudio y, en las próximas fases, quices, evaluaciones, laboratorios simulados, asistencia y planeador de clase.

Documento de arquitectura y hoja de ruta: https://claude.ai/artifact/6yfdoh1Hht5ejWqraJ6AmC

La versión 1 (sitio estático de logaritmos en GitHub Pages) queda en la etiqueta `v1-logaritmos` y, como referencia, en `legacy/v1/`.

## Estructura

```text
apps/api/      Django 5.2 + DRF: usuarios, cursos, grupos, matrículas, recursos, seguimiento
apps/web/      React + Vite + TypeScript + Tailwind; las guías MDX se cargan bajo demanda
content/       Guías en MDX, una carpeta por curso (content/<curso>/...)
legacy/v1/     Código del portal v1, solo como referencia
docker-compose.yml
```

## Arrancar en local

Requisito: Docker Desktop.

```bash
cp .env.example .env          # en Windows: copy .env.example .env
docker compose up --build
```

| Qué | Dirección |
| --- | --- |
| Plataforma | http://localhost:5173 |
| Administrador de Django | http://localhost:5173/api/admin/ |
| Correos de prueba (Mailpit) | http://localhost:8025 |

Al primer arranque se crean las instituciones, los seis cursos, tu cuenta de administrador (`ADMIN_EMAIL` y `ADMIN_PASSWORD` del `.env`) y un estudiante de prueba inscrito en Matemática Básica 2027-1: `estudiante@demo.local` / `demo-portal-2027`.

## Escribir una guía

1. Crea un archivo `.mdx` en `content/<curso>/...` con este encabezado:

   ```markdown
   ---
   id: mb-log-02                 # único dentro del curso
   titulo: "Fase 2: propiedades"
   curso: matematica-basica      # identificador del curso
   tipo: guia                    # guia | quiz | evaluacion | laboratorio
   unidad: Logaritmos
   orden: 2
   publicar: 2027-02-17          # opcional; vacío = visible de inmediato
   ---
   ```

2. Escribe en Markdown. Las fórmulas van entre `$...$` (en línea) o `$$...$$` (en bloque). Un signo de pesos literal se escribe `\$`.
3. Cada título `##` es una sección del seguimiento de estudio. No pongas fórmulas en los títulos `##`.
4. Usa los componentes sin importarlos. Las guías de `content/matematica-basica/logaritmos/` sirven de ejemplo de todos.

   | Componente | Para qué |
   | --- | --- |
   | `<Video youtube="…">` | Clase grabada de YouTube |
   | `<Taller href={…}>` | Taller en PDF (importa el archivo con `?url`) |
   | `<Callout tipo="nota\|importante">` | Recuadro de aviso |
   | `<Ejemplo dado hallar resultado>` | Ejemplo resuelto plegable; los pasos van como hijos |
   | `<QuickCheck>` | Calentamiento con reintentos (`texto` si las opciones no son fórmulas) |
   | `<PracticeQuiz>` con `<Pregunta>` | Práctica autocalificada en el navegador |
   | `<DefinitionExplorer>` | Visualizador de la definición de logaritmo |
   | `<PropertiesExplorer>` | Explorador de propiedades de los logaritmos |
   | `<LogGraphExplorer>` | Gráfica interactiva de la función logarítmica |
   | `<ExponentialSolver>` | Resolutor paso a paso de b^x = c |
   | `<LogCalculator>` | Calculadora de logaritmos paso a paso |
5. Registra la guía en la base de datos:

   ```bash
   docker compose exec api python manage.py sync_content
   ```

## Pruebas

```bash
docker compose exec api python manage.py test
docker compose exec web npm run build
```

## Limitaciones conocidas de la fase 0

- Las guías se empaquetan con el frontend, así que una guía con fecha de publicación futura no se muestra en la plataforma, pero su código sí viaja en el paquete. Para material de evaluación esto se resuelve en la fase 2, cuando el contenido calificable se sirva desde la API.
- La práctica final (`<PracticeQuiz>`) califica en el navegador y no guarda la nota; se reemplaza por el motor de quices en la fase 2.
- La importación de listas de estudiantes desde Excel o CSV llega en la fase 1; por ahora los grupos y estudiantes se crean desde el administrador.
