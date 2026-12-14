# Laboratório da 8.3: dependências

`subir.sh` sobe um registro npm que só existe nesta caixa (`http://127.0.0.1:4873/`), com um pacote feito para a aula. Nada vai para o npm público nem vem dele.

| Comando | Para quê |
|---|---|
| `./subir.sh` | sobe o registro e publica `cores-utilitarias` 1.0.0 |
| `./subir.sh publicar` | publica a 1.0.1 com a hora de agora |
| `./subir.sh parar` | para e apaga o registro |
| `./osv.sh <pasta>` | osv-scanner num projeto seu |
| `./sbom.sh <pasta>` | SBOM do projeto, em CycloneDX |
| `./verificar.sh` | confere os passos 2 a 5 |

Versões desta caixa: npm 11 (vem com o Node 24) e pnpm 11.29.0. Um npm 12 já bloqueia o `postinstall` de dependência por padrão; o passo 2 ficaria diferente.

Sem um projeto seu com lockfile à mão, use o clone da 8.1: `./osv.sh ~/alvos/vn-historico`.

Para recomeçar do zero: na pasta `app/`, `rm -rf node_modules package-lock.json pnpm-lock.yaml`, volte o `package.json` para `^1.0.0` e deixe o `pnpm-workspace.yaml` vazio.
