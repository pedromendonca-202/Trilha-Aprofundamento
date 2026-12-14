#!/bin/sh
# Syft: a lista de tudo que um projeto contém (SBOM), em CycloneDX. Uso: lab-8-3/sbom.sh <pasta>
LAB=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd); . "$LAB/../ferramentas/lab.sh"
pasta_do_aluno "${1:-}"
precisa syft
SYFT_CHECK_FOR_APP_UPDATE=false "$BIN/syft" scan "dir:$ALVO" -q -o cyclonedx-json="$EVID/sbom-$NOME.json" || exit 1
echo "$(jq '.components | length' "$EVID/sbom-$NOME.json") componentes em $EVID/sbom-$NOME.json"
