FROM node:24.24.0-trixie-slim@sha256:dba4ec110a0d6a2f5c030319586a231e634325e344b80577e25f9cbf303aa6f7
WORKDIR /app
COPY m3/jwt/package.json m3/jwt/package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund && install -d -o node -g node /dados
COPY m3/jwt/servidor.mjs ./
COPY m3/aluno/listas/segredos-jwt.txt /listas/segredos-jwt.txt
USER node
CMD ["node", "servidor.mjs"]
