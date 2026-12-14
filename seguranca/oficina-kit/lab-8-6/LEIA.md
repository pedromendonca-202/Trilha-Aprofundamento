# Laboratório da 8.6: GitHub Actions

Tudo na caixa, em `~/oficina/kit`, sem token do GitHub.

| Comando | O que faz |
|---|---|
| `lab-8-6/preparar.sh` | copia o repositório de teste para `~/oficina/repo-teste` |
| `lab-8-6/zizmor.sh ~/oficina/repo-teste --min-severity high` | só os achados altos |
| `lab-8-6/zizmor.sh ~/oficina/repo-teste` | todos |
| `lab-8-6/verificar.sh ~/oficina/repo-teste` | confere a correção (o mesmo que `./oficina conferir 8.6 ~/oficina/repo-teste`) |

## O SHA de uma ação

`git ls-remote` pergunta ao GitHub qual commit está por trás de uma etiqueta, sem conta nem token:

```
git ls-remote https://github.com/actions/checkout 'refs/tags/v4' 'refs/tags/v4^{}'
```

Use o código de 40 caracteres. Se vierem duas linhas, vale a que termina em `^{}`: é o commit; a outra é só a etiqueta. No workflow, deixe a versão num comentário: `uses: actions/checkout@<código> # v4`.

## Ver a injeção no GitHub (opcional)

Só num repositório **privado** e vazio, criado para isto. Crie nele dois segredos, `DEPLOY_TOKEN` e `NPM_TOKEN`, os dois com o valor `falso-nao-e-segredo`. No seu computador, copie a pasta `oficina-kit/lab-8-6/repo-teste` para fora da sala e, dentro da cópia:

```
git init -b main
git add .
git commit -m "repositório de teste"
git remote add origin <endereço do repositório privado>
git push -u origin main
```

O workflow só dispara em PR depois que o arquivo está no ramo padrão. No fim, apague o repositório no GitHub.
