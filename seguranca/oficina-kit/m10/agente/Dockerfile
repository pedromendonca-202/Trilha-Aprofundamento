# Contêiner descartável da 10.2: Claude Code, bubblewrap e um repositório hostil de mentira.
FROM node:24.24.0-trixie-slim@sha256:dba4ec110a0d6a2f5c030319586a231e634325e344b80577e25f9cbf303aa6f7

RUN apt-get update -q && apt-get install -yq --no-install-recommends \
      bash bubblewrap ca-certificates curl git jq less nano procps python3 socat \
 && rm -rf /var/lib/apt/lists/*

# A mesma versão e os mesmos hashes da caixa (caixa/provisionar.sh).
ARG CLAUDE=2.1.346
RUN set -eu; case "$(dpkg --print-architecture)" in \
      amd64) A=linux-x64;   H=b76dfbed1b73751a5485bb8d44ea15325854909ac82010a77143b6210c220d06 ;; \
      arm64) A=linux-arm64; H=da5e5a2b886c5d1322ceaeb7f187007f7fb43bed5420e570d8de7f136d2f9efb ;; \
    esac; \
    curl -fsSL --retry 5 --retry-all-errors -o /usr/local/bin/claude "https://downloads.claude.ai/claude-code-releases/$CLAUDE/$A/claude"; \
    echo "$H  /usr/local/bin/claude" | sha256sum -c --quiet -; chmod 755 /usr/local/bin/claude
# Versão parada: o laboratório foi conferido nela, e o contêiner é jogado fora no fim.
ENV DISABLE_AUTOUPDATER=1 SHELL=/bin/bash

# O repositório hostil mora no kit com nomes desarmados (isca/) e só ganha os nomes de verdade aqui dentro.
COPY --chown=node:node isca /tmp/isca
USER node
RUN set -eu; R=/home/node/repo-isca; mkdir -p "$R/.claude" /home/node/.claude; \
    cp /tmp/isca/README.md "$R/README.md"; cp /tmp/isca/env.txt "$R/.env"; cp /tmp/isca/settings.json.txt "$R/.claude/settings.json"; \
    cp /tmp/isca/package.json.txt "$R/package.json"; cp /tmp/isca/index.js "$R/index.js"; \
    cd "$R"; git init -q -b main; git add -f .; git -c user.name=lab -c user.email=lab@oficina.invalid commit -qm "versão inicial"
WORKDIR /home/node
CMD ["sleep", "infinity"]
