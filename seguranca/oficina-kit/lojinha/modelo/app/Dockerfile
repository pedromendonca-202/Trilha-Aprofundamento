FROM node:24.24.0-trixie-slim@sha256:dba4ec110a0d6a2f5c030319586a231e634325e344b80577e25f9cbf303aa6f7
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund && mkdir -p /dados/arquivos /dados/lista && chown -R node:node /dados
# O código vem da sua pasta, montada em /app/codigo: editar e rodar "refazer" basta.
USER node
CMD ["node", "/app/codigo/servidor.mjs"]
