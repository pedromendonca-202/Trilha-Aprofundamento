# Onde mora cada decisão de permissão

Uma linha por decisão do seu sistema (ou do Agendê, se ainda não tem um). "Onde mora" é um lugar só: banco (RLS), serviço ou motor de permissão.

| Decisão | Onde mora | Por quê | Custo ou risco |
|---|---|---|---|
| Exemplo: separar um cliente do outro | banco (RLS) | vale para toda porta de entrada, inclusive o SQL do relatório | a role que ignora RLS passa por cima; o job precisa filtrar sozinho |
|  |  |  |  |
|  |  |  |  |
|  |  |  |  |

## Quem age sem pessoa na frente

Job, webhook ou agente: em nome de quem ele age, e o que ele não alcança?
