#!/bin/sh
# trufflehog: mostra só as credenciais que ainda valem. Ele TENTA USAR cada chave achada no provedor dela:
# rode só nos seus repositórios. Para a chave secreta do Supabase não serve ("nenhum achado" não quer dizer nada).
# Uso: lab-8-1/trufflehog.sh <pasta do repositório>
LAB=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd); . "$LAB/../ferramentas/lab.sh"
pasta_do_aluno "${1:-}"; shift
precisa trufflehog
# O JSON traz o valor em "Raw": daqui só sai detector, arquivo, commit e linha.
"$BIN/trufflehog" git "file://$ALVO" --results=verified --no-update --json "$@" 2>/dev/null |
  jq -r '"VIVA: \(.DetectorName) em \(.SourceMetadata.Data.Git.file):\(.SourceMetadata.Data.Git.line), commit \(.SourceMetadata.Data.Git.commit[0:10])"' |
  tee "$EVID/trufflehog-$NOME.txt"
[ -s "$EVID/trufflehog-$NOME.txt" ] || echo "Nenhuma credencial viva confirmada." | tee "$EVID/trufflehog-$NOME.txt"
