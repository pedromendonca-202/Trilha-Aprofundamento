FROM node:24.24.0-trixie-slim@sha256:dba4ec110a0d6a2f5c030319586a231e634325e344b80577e25f9cbf303aa6f7
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund
# O código vem da pasta do kit, montada em /app/codigo: editar e reiniciar basta, sem construir de novo.
USER node
CMD ["node", "/app/codigo/servidor.js"]
