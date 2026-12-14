FROM node:24.24.0-trixie-slim@sha256:dba4ec110a0d6a2f5c030319586a231e634325e344b80577e25f9cbf303aa6f7
WORKDIR /app
RUN apt-get update && apt-get install -y python3 make g++
ARG NPM_TOKEN
COPY . .
RUN NPM_TOKEN=$NPM_TOKEN npm run build
RUN rm .env
EXPOSE 8080
CMD ["node", "servidor.js"]
