# Laboratório 6.2: quem pode ver este documento?

De 35 a 45 minutos. O Claude desta oficina pode escrever o SQL com você; as previsões e as decisões são suas.

A rede Bem Viver guarda laudos e contratos no Agendê, em pastas. A permissão não é por cargo: é por **relação**. Um grupo lê uma pasta, uma pessoa de fora recebe um documento só. Cada fato é uma linha da tabela `tuplas`.

```
pasta rede ................ lida pelo grupo direcao (gabi)
├── manual-da-rede
├── pasta centro .......... lida pelo grupo equipe-centro (nina)
│   ├── aluguel-centro .... lido também por teo, o contador, que é de fora
│   └── pasta laudos-centro
│       ├── laudo-ana
│       └── laudo-bruno
└── pasta norte ........... lida pelo grupo equipe-norte (caio)
    └── laudo-norte-1 a laudo-norte-20
```

| Arquivo | O que é |
|---|---|
| `esquema.sql`, `dados.sql` | as tabelas e as tuplas. Não mexa |
| `ver.mjs` | sobe o banco (porta 4629), faz as perguntas e desliga. Não mexa |
| `permissao.sql` | as funções que decidem. **É este que você muda** |
| `permissao.mjs` | o que a tela e o assistente de IA chamam. **É este que você muda** |

Os comandos rodam de dentro desta pasta.

## 1. Preveja (5 min)

Olhando só o desenho acima, anote sim ou não:

1. teo pode ver `aluguel-centro`?
2. nina pode ver `laudo-ana`?
3. teo pode ver `laudo-ana`?
4. gabi pode ver `laudo-ana`? E caio?
5. Quando nina busca "laudo", quantos resultados deveriam aparecer?

## 2. Veja (5 min)

```
node ver.mjs
```

Esperado agora: só a primeira pergunta responde `sim`; nina, teo e caio recebem os mesmos 5 laudos do Norte na busca; e teo continua com `sim` depois de a tupla dele ser apagada. Compare com o que você previu: são três defeitos diferentes. Diga qual é qual antes de abrir o código.

Se disser que o Postgres não subiu na porta 4629, outro programa está nela, quase sempre outro `ver.mjs` aberto: feche e rode de novo.

## 3. Subir pelas pastas (10 min)

Em `permissao.sql`, a função `pode_ver` só olha a tupla que aponta para o documento. Faça ela subir: do documento para a pasta, da pasta para a pasta de cima, até acabar. A função `crachas`, logo acima, já faz esse tipo de caminhada com `with recursive`; use como modelo.

Esperado em `node ver.mjs`: `nina laudo-ana sim`, `gabi laudo-ana sim`, e teo e caio com `não`.

Se nina continua com `não`, você subiu um degrau só: `laudo-ana` está a dois degraus da pasta que ela lê. Se aparecer "passou de 8 segundos", há um caminho que dá volta, e `union` termina onde `union all` não termina.

## 4. A busca que não conta segredo (10 min)

Preencha `documentos_visiveis`: a mesma caminhada ao contrário, das pastas e documentos que a pessoa lê para tudo o que está dentro. Depois use essa função dentro da consulta de `buscar`, em `permissao.mjs`.

Esperado: nina com 2 resultados (`laudo-bruno, laudo-ana`), teo com 0, caio com 5.

Se nina ficou com 0, o filtro está depois do `limit`: a consulta pegou os 5 mais novos da rede, que são do Norte, e jogou todos fora.

## 5. Retirar tem de valer já (5 min)

Teo ainda abre o contrato depois de perder o acesso. Ache quem se lembra da resposta antiga e decida o que fazer. Aqui, uma tupla pode sumir por qualquer caminho: a tela, um script, o sistema do cliente.

Esperado: `depois  teo   aluguel-centro   não`.

## 6. Decida, no caderno (10 min)

Preencha `caderno/06b-autorizacao.md`, na pasta da oficina: pelo menos três decisões do seu sistema, onde cada uma mora (RLS, serviço ou motor), por quê, e o custo ou o risco. O motor de permissão pode não aparecer: para muito sistema, essa é a resposta certa.

Na pasta da oficina:

```
node ../arquitetura/oficina-kit/kit.mjs conferir 6.2
```

A conferência usa outra rede, com outros nomes e uma pasta que dá volta.

## Em produção

Aqui o motor de permissão são duas funções de SQL, e para muito SaaS pequeno isso basta. Quando os tipos e as regras crescem, há servidores prontos com o mesmo modelo de tuplas: OpenFGA e SpiceDB. O que você viu à mão (subir, descer e o que está guardado na memória) é o que eles chamam de *check*, *list objects* e consistência.
