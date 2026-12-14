# WAF na frente do Juice Shop (aula 11.4)

Na caixa, em `~/oficina/kit`:

```
./oficina subir waf                    nível 1 (o padrão)
./oficina subir waf --paranoia 3       sobe de nível; os usuários do Juice Shop continuam
./oficina subir waf --metodos-rest     aceita também PUT, PATCH e DELETE
./oficina logs waf                     as regras que casaram (id, mensagem e pontos)
./oficina conferir 11.4
```

Endereço no navegador: `http://127.0.0.1:8081` (na VM, `http://<IP-DA-VM>:8081`). De dentro da caixa: `curl -H 'Host: loja.lab' http://$OFICINA_IP:8081/`.

A sua exceção vai em `~/oficina/waf-excecoes.conf`, criado na primeira vez com um molde. Subir o WAF de novo relê o arquivo. Se ele não subir, há erro de escrita: `./oficina logs waf` mostra a linha.

Três coisas que confundem a medida:

- **Abrir pelo IP soma pontos.** A regra 920350 dá 3 pontos a todo pedido com um IP no `Host`. Por isso os `curl` levam `-H 'Host: loja.lab'`.
- **`PUT` e `DELETE` são recusados no nível 1.** É o padrão do CRS (regra 911100), e o Juice Shop grava avaliação por `PUT`. É um falso positivo de verdade: anote. Para medir só o texto da avaliação, suba com `--metodos-rest`.
- **`../` codificado no caminho volta 400, não 403.** Quem recusa é o próprio nginx, antes do CRS. Não conte como regra.
