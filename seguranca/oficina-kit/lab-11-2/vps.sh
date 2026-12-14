#!/bin/sh
# A "vps" da 11.2, um servidor descartável que existe só dentro da caixa, em 10.77.0.10. Uso, na caixa:
#   lab-11-2/vps.sh subir       constrói e liga (na primeira vez, um ou dois minutos)
#   lab-11-2/vps.sh entrar      o "console do provedor": entra sem passar pelo SSH, mesmo que você se tranque
#   lab-11-2/vps.sh levar <arquivo>   copia um arquivo para /home/ubuntu/ da vps
#   lab-11-2/vps.sh de-novo     joga fora e devolve a máquina crua
#   lab-11-2/vps.sh apagar      apaga tudo
LAB=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd); . "$LAB/../ferramentas/lab.sh"
IP=10.77.0.10
dc() { docker compose -f "$LAB/vps/compose.yaml" "$@"; }
apagar() { dc down -v; [ ! -f "$HOME/.ssh/known_hosts" ] || ssh-keygen -R "$IP" >/dev/null 2>&1; }
subir() {
  # A caixa em contêiner não traz o cliente de SSH; na VM ele já existe.
  command -v ssh >/dev/null || { echo "Instalando o cliente de SSH na caixa..."; sudo apt-get update -q >/dev/null && sudo apt-get install -yq --no-install-recommends openssh-client >/dev/null 2>&1 || morrer "Não consegui instalar o openssh-client. A caixa está com internet?"; }
  dc up -d --build --wait --wait-timeout 120 || morrer "A vps não subiu. Veja: docker logs vps. Para recomeçar: lab-11-2/vps.sh de-novo"
  echo "vps no ar em $IP, só para quem está na caixa.
  Console (não usa SSH):  lab-11-2/vps.sh entrar
  Primeira medição:       lab-11-2/medir.sh $IP antes"
}
case "${1:-}" in
  subir) subir ;;
  entrar) shift; T=-i; [ -t 0 ] && T=-it
    if [ $# -gt 0 ]; then exec docker exec $T -u ubuntu -w /home/ubuntu vps "$@"; else exec docker exec $T -u ubuntu -w /home/ubuntu vps bash -l; fi ;;
  levar) [ -f "${2:-}" ] || morrer "Diga o arquivo. Ex.: $0 levar lab-11-2/instalar-docker.sh" 2
    docker cp -q "$2" vps:/home/ubuntu/ && docker exec vps chown -R ubuntu:ubuntu /home/ubuntu && echo "Levado para /home/ubuntu/$(basename "$2") na vps" ;;
  de-novo) apagar; subir ;;
  apagar) apagar ;;
  *) morrer "Uso: lab-11-2/vps.sh subir|entrar|levar <arquivo>|de-novo|apagar" 2 ;;
esac
