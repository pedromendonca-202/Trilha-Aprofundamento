# Laboratório da 8.4: Semgrep

| Comando (na caixa, em `~/oficina/kit`) | O que faz |
|---|---|
| `lab-8-4/semgrep.sh ~/alvos/vn-historico` | roda `p/owasp-top-ten` e `p/javascript` |
| `lab-8-4/semgrep.sh <pasta de um projeto seu> ~/oficina/regra.yml` | roda só a sua regra |
| `lab-8-4/conferir-regra.sh ~/oficina/regra.yml` | testa a sua regra nos cinco arquivos de `lab-8-4/testes/`, copiados para `~/oficina/testes-8-4` com uma chave falsa sorteada |

A pasta `~/alvos/vn-historico` é a que você clonou na 8.1. Se ela não existe: `git clone https://github.com/cr0hn/vulnerable-node ~/alvos/vn-historico`.

Na primeira vez, a imagem do Semgrep é baixada (cerca de 1,6 GB em disco). Os conjuntos `p/...` vêm do registro do Semgrep a cada execução, então a contagem muda com o tempo. Eles têm licença própria (Semgrep Rules License), que não deixa redistribuir: por isso não vêm no kit.
