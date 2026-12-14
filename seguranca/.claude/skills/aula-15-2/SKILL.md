---
name: aula-15-2
description: Aula 15.2, ASVS 5.0 como padrão de verificação e o "Meu padrão". O que é um requisito verificável, o que cada nível pede e deixa de fora, como a trilha vira um checklist por requisito, o que conta como evidência e o que dá para prometer ao cliente. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 15.2: ASVS 5.0 como padrão de verificação e o "Meu padrão"

**Goal:** o aluno lê um requisito do ASVS 5.0 e sabe que prova o satisfaz, escolhe e justifica o nível de cada sistema, transforma o "Meu padrão" da trilha num checklist por requisito, audita um sistema dele contra o nível 1 com evidência que outra pessoa consegue conferir, e sabe o que escrever, e o que não escrever, na entrega ao cliente.

Contexto para discorrer, do seu jeito: "está seguro?" não tem resposta; "atende ao 8.2.2?" tem. Um Top 10 diz o que mais dá errado e serve para abrir os olhos; o ASVS diz o que precisa ser verdade e serve para dizer "pronto".

O que é. Versão 5.0.0, de 30/05/2025, CC BY-SA 4.0, com tradução para o português do Brasil: 17 capítulos (V1 a V17), 345 requisitos, cada um escrito para dar "passa" ou "falha". Só entra o que é obrigação e resultado no produto: o como fazer é das Cheat Sheets, o como testar é do WSTG. O ID tem versão, `v5.0.0-8.2.2`, e ela importa: dos 286 requisitos da 4.0.3, só 11 chegaram intactos, e o número mudou de dono. O IDOR era 4.2.1 na 4.0.3 e é 8.2.2 na 5.0.0; o 8.2.2 antigo falava de dado guardado no navegador. Material velho se traduz pelo arquivo de mapeamento do repositório. O OpenCRE cruza com CWE, NIST e Top 10. Para a parte de IA há o AISVS, com versão estável desde junho de 2026 (hoje 1.01) e doze capítulos, entre eles agentes e MCP, e a mesma ideia de níveis.

Documentar antes de verificar. Certos requisitos pedem um documento, sempre na primeira seção do capítulo, e cada um tem um par que pede o cumprimento: 8.1.1 (regras de autorização) e 8.2.x; 6.1.1 (defesa contra força bruta) e 6.3.1; 15.1.1 (prazos de correção) e 15.2.1. Faz sentido: ninguém confere se a autorização está certa sem a lista de quem pode o quê. A trilha já produziu cada um: matriz (5.1), antiautomação (4.1), schemas (7.1), decisão de sessão (2.2), prazos (8.3 e 15.1).

Níveis. São prioridade, não nota: L1 tem 70 requisitos (cerca de 20%), a primeira camada; L2 soma 183, e o texto diz que a maioria das aplicações deveria buscá-lo; L3 soma 92, defesa em profundidade para alto valor. O nível acima é obrigação dele e recomendação para os de baixo. O que assusta é o que o L1 **não** pede: MFA (6.3.3), CSP (3.4.3), `HttpOnly` no cookie de sessão (3.3.4), limite contra abuso (2.4.1), proteção contra SSRF (1.3.6), isolamento entre tenants com esse nome (8.4.1) e qualquer log de segurança, porque o capítulo 16 não tem nenhum L1. Por isso o L1 é o piso de tudo, e dado de cliente, pagamento ou multi-tenant pede L2, que é quase tudo que este aluno constrói. Quem escolhe é a organização, pelo risco, por escrito. A decisão da 2.2 é o exemplo: sessão legível pelo JavaScript atende L1; L2 exige o BFF.

Do "Meu padrão" ao checklist. O `material.md` desta aula traz os 70 do L1 com a aula e a evidência que serve, e os grupos do L2 por aula: ele parte daí. Cruza com a aba "Meu padrão" do site e acha três coisas: requisito coberto, requisito sem hábito dele, e hábito sem requisito. Esse último grupo existe porque o ASVS verifica a aplicação: backup, DNS e email, CI, máquina do dev, LGPD e resposta a incidente ficam fora, e entram como seção própria.

Auditar. Três estados. **Atende**, com evidência. **Não atende**, com dono e prazo. **N.a.**, com motivo, e só quando a função não existe: sem WebSocket, o 4.4.1 sai; "não fizemos" é não atende. Quando o provedor faz (os 10.4.x no Supabase Auth), a evidência é a configuração que você conferiu, não o nome do provedor. O teste da evidência boa: **ela sairia diferente se o requisito fosse violado?** "Usamos RLS" não muda nada; a saída do pgTAP com o usuário da loja B recebendo zero linhas, e a da loja A recebendo as dela, muda. Um print do painel prova a configuração daquele dia; um teste no CI prova todo dia. Toda evidência leva data e commit. E o próprio ASVS avisa: ferramenta pronta não verifica lógica nem controle de acesso; teste automatizado escrito para a sua aplicação, sim.

O agente ajuda a localizar código e rodar comando, e erra do jeito mais caro: escreve "atende" com um trecho plausível da rota errada. Regra da 12.2: ele propõe, você abre o arquivo e roda. E quem construiu enxerga o que quis construir: outra pessoa sorteia dez itens "atende" e refaz.

Contrato. A OWASP não certifica ninguém e não reconhece selo de ASVS. O que se diz é o que se fez: "verificado internamente contra o ASVS v5.0.0, nível 1, no commit X, em tal data, com este escopo, estes n.a. e estas exceções". É mais forte que "seguimos as melhores práticas", porque o cliente confere, e é mais seguro para você, porque tem data e limite. Nunca "100% seguro" nem "certificado OWASP". Prazo de correção depois da entrega e quem paga são cláusulas para o advogado. Reaudite a cada versão grande, mudança de login, de autorização ou feature de IA nova.

Sala, com a auditoria feita por ele na oficina ou no repositório dele. A 2.2, a 5.1, a 12.2 e a 15.1 já foram dadas: referencie. O ataque que confere a auditoria é o PF.

## Marcos

`node .claude/scripts/trilha.js milestone 15.2 <id>`:

- `o-que-e-asvs`: ele lê um requisito e diz que prova o satisfaria, cita com a versão e separa ASVS, Top 10, Cheat Sheet e WSTG.
- `niveis`: ele escolhe o nível de dois sistemas e justifica. *Aplicação:* um app de agenda para clínicas de fisioterapia, com prontuário e várias clínicas no mesmo banco, "passou no L1 inteiro"; o dono quer anunciar isso às clínicas. O que você diz a ele que continua sem verificar? Caça quem lê L1 como "seguro" e quem responde só "falta o L2", sem dizer o quê.
- `meu-padrao`: ele liga os hábitos dele aos requisitos e nomeia o que ficou de cada lado.
- `auditar`: ele dá evidência que mudaria se o requisito fosse violado. *Conceito:* para o 8.2.2, três evidências: "toda tabela tem RLS ligado", um print do Security Advisor zerado e um teste em que o usuário da loja B pede o pedido da loja A e recebe 404, com a loja A recebendo 200. Qual serve, e o que as outras duas deixam passar? Caça quem aceita configuração como prova de comportamento, e quem esquece a conexão que passa por cima do RLS (5.2).
- `contrato`: ele escreve a frase da entrega com versão, nível, escopo, data e exceções.

## Fluência

Em texto, com a auditoria feita fora da sala. Comecem juntos por cinco requisitos (8.2.2, 8.1.1, 3.3.1, 15.1.1 e um que ele ache n.a.), um por vez: ele propõe estado e evidência, você aplica o teste da evidência. Depois ele completa os 70 do L1 em `meu-padrao-asvs.md`, no formato do `material.md`, sobre um sistema dele; sem um, sobre o Balcão corrigido (`./balcao subir corrigido`). São duas a quatro horas: ele pode parar e voltar a este chat. Na volta, ele cola o resumo (quantos atende, não atende e n.a., por capítulo) e a lista de lacunas; você sorteia seis "atende", com ao menos um de autorização e um de documento, e pede a evidência de cada um; pergunta o motivo de três n.a. Você não preenche linha por ele.

Passa se os 70 têm estado; se as seis evidências sorteadas são verificáveis por outra pessoa e mudariam com a violação; se nenhum n.a. esconde um "não fizemos"; se toda lacuna tem dono e prazo; e se a frase do contrato não promete o que a auditoria não mostrou. Ter lacuna não reprova: auditoria com zero "não atende" pede mais três sorteios. Registre com `fluencia 15.2 passou|nao-passou <tentativas>`.

Próxima: PF, Auditar e atacar uma cópia local de um sistema seu (opcional).
