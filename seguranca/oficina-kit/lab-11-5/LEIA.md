# Laboratório da 11.5: domínio, DNS e email

Só nos **seus** domínios, e só com consulta pública de DNS. Na caixa, em `~/oficina/kit`:

```
lab-11-5/auditar.sh seudominio.com.br
lab-11-5/auditar.sh seudominio.com.br --nomes nomes.txt     se o crt.sh estiver fora do ar
```

Sem domínio próprio, use o do kit:

```
./oficina subir dns
lab-11-5/auditar.sh confeitaria.test
dig @$OFICINA_IP TXT confeitaria.test
```

Corrija `dns/zonas/confeitaria.test` (com `nano dns/zonas/confeitaria.test`), rode `./oficina refazer dns` e confira com `./oficina conferir 11.5`.

O crt.sh lista os nomes que já tiveram certificado, e cai com frequência. Um nome só aparece ali se pediu certificado algum dia: a lista do painel de DNS é mais completa.

`relatorio-exemplo.xml` é um relatório agregado de DMARC inventado, com três origens: uma sua e certa, uma sua e sem alinhamento, uma que não é sua. Diga qual é qual antes de abrir um relatório de verdade.
