# Laboratório da 11.2: endurecer um servidor

O roteiro é o da aula (`material.md`). Aqui fica o que é do kit. Tudo na caixa, em `~/oficina/kit`.

| Comando | O que faz |
|---|---|
| `lab-11-2/vps.sh subir` | cria a `vps`, um servidor descartável que só existe dentro da caixa, em `10.77.0.10` |
| `lab-11-2/vps.sh entrar` | o "console do provedor": entra nela sem passar pelo SSH, mesmo que você se tranque |
| `lab-11-2/vps.sh levar <arquivo>` | copia um arquivo da caixa para `/home/ubuntu/` da `vps` |
| `lab-11-2/medir.sh 10.77.0.10 <rotulo>` | nmap e ssh-audit de fora; com `VPS_SSH=ana@10.77.0.10` na frente, também o que se mede por dentro |
| `lab-11-2/comparar.sh` | confere tudo (o mesmo que `./oficina conferir 11.2`) |
| `lab-11-2/vps.sh de-novo` | joga a `vps` fora e devolve a máquina crua |
| `lab-11-2/vps.sh apagar` | apaga tudo |

Use três rótulos: `antes`, `furo` (com a 5432 aberta) e `depois`.

A `vps` é um contêiner com systemd, SSH, firewall e um Docker próprio: para este roteiro, ela se comporta como a máquina que um provedor entrega. O que não é igual: ela divide o kernel com a caixa, então atualização de kernel e reinício por causa dela não aparecem aqui.

## Com uma VM do Multipass no lugar

Quem usa a VM pode criar uma segunda de verdade: `multipass launch 24.04 --name vps --cpus 2 --memory 2G --disk 10G`. O console é `multipass shell vps`, e levar arquivo é `multipass transfer oficina-kit/lab-11-2/instalar-docker.sh vps:/home/ubuntu/`. Se a caixa não alcançar o IP dela (acontece com o Multipass sobre VirtualBox), use a `vps` em contêiner.
