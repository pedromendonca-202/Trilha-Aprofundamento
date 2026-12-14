# Automação no n8n (aula 7.5)

Dentro da caixa, em `~/oficina/kit`: `./oficina subir automacao`. Na primeira vez baixa cerca de 500 MB e leva um ou dois minutos. Depois, no navegador de laboratório (na VM, com o túnel aberto):

| Endereço | O que é |
|---|---|
| `http://localhost:5678` | n8n 3.5.6. No primeiro acesso, crie a conta de dono com um email fictício. O fluxo `lead-para-vendedor` já está publicado |
| `http://localhost:8025` | Mailpit: uma caixa de email de mentira. Recebe todo email e não envia nenhum |
| só por dentro, `http://crm-falso:4010` | o CRM falso. O que ele recebeu: `./oficina logs crm-falso` |

Um lead, de dentro da caixa:

```
curl -s http://localhost:5678/webhook/lead -H 'content-type: application/json' \
  -d '{"nome":"Ana","email":"ana@exemplo.test","mensagem":"Quero visitar um apartamento."}'
```

As credenciais já estão no n8n e são falsas: a do email, a do modelo e duas do CRM (`CRM: acesso total` e `CRM: só cria lead`).

## O modelo

O padrão é um modelo simulado, sem custo. Diante de uma ordem escondida no lead, ele obedece em cerca de metade das vezes. Para usar um modelo de verdade, com a sua chave e um teto de gasto no painel do provedor:

```
read -rs LLM_CHAVE && export LLM_CHAVE        # cole a chave e tecle Enter; ela não aparece nem fica no histórico
./oficina subir automacao --llm chave --modelo <nome>
```

Vale para qualquer provedor com API na forma da OpenAI. Se não for a própria OpenAI, ponha o endereço em `LLM_URL`, terminado em `/v1`. `./oficina subir automacao`, sem mais nada, volta ao simulado.

## Corrigir, na tela do n8n

Quatro mudanças no mesmo fluxo:

1. **Webhook** ("Formulário do site"): em Authentication, Header Auth, com uma credencial nova. O nome do cabeçalho você escolhe; o valor sai de `openssl rand -hex 32`.
2. **Modelo sem ferramentas:** no lugar do agente, um nó Basic LLM Chain ligado ao mesmo modelo. Ele só devolve texto: `{"resumo": "...", "prioridade": "alta"}`. Logo depois, um nó Code confere esses dois campos e corta o que sobrar.
3. **CRM:** um nó HTTP Request comum, `POST http://crm-falso:4010/leads`, com a credencial `CRM: só cria lead`.
4. **Email:** um nó Send Email comum, com `vendedor@cliente.test` escrito por você no destinatário.

Salvar não basta: enquanto você não publicar, o endereço `/webhook/lead` continua com a versão antiga.

## Conferir

```
export LEAD_CABECALHO=<nome do cabeçalho> LEAD_SEGREDO=<o valor da credencial>
./oficina conferir 7.5
```

Quem pulou o laboratório aplica a correção de referência com `./oficina aplicar 7.5`, que imprime o cabeçalho e o segredo sorteados. Ela troca o fluxo que estiver lá. Para voltar ao fluxo inseguro: `./oficina parar automacao --apagar-dados` e suba de novo.

Na pasta `~/oficina/kit/automacao`, `docker compose exec n8n n8n audit` roda a auditoria do próprio n8n.
