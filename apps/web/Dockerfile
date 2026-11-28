# Desarrollo: servidor de Vite con recarga en vivo. Se ejecuta con el repositorio
# montado en /repo para que las guías de /repo/content se recarguen al editarlas.
FROM node:22-alpine
WORKDIR /repo/apps/web
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
EXPOSE 5173
CMD ["npm", "run", "dev"]
