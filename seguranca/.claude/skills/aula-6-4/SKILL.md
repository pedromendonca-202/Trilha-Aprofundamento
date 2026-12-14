---
name: aula-6-4
description: Aula 6.4, upload e armazenamento de arquivos, do tipo real do arquivo ao SVG que executa script, bucket privado com URL assinada, processamento com limites e o arquivo que nem deveria ser guardado. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 6.4: Upload e armazenamento de arquivos

**Goal:** o aluno recebe arquivo de usuário sem transformar o próprio domínio em hospedagem de XSS ou de malware: confere o tipo pelo conteúdo e por allowlist, recusa ou rasteriza SVG, gera o nome e o caminho no servidor, guarda em bucket privado com policy por tenant, serve por URL assinada curta (ou por outro domínio, ou como download), processa com limites de tamanho, de pixels e de descompactação, e apaga o que já cumpriu a finalidade.

Contexto para discorrer, do seu jeito: um upload tem três "tipos", e dois são do atacante. A extensão é o nome que ele escolheu. O `Content-Type` da requisição é o cabeçalho que ele escreveu. Só o conteúdo é do arquivo: os primeiros bytes (magic bytes) dizem o formato real, `89 50 4E 47` para PNG, `FF D8 FF` para JPEG, `%PDF-` para PDF, `PK` para zip (e para `.xlsx` e `.docx`). Mesmo o conteúdo engana quando o arquivo é poliglota, válido em dois formatos ao mesmo tempo, e HTML e SVG não têm magic bytes: são texto. A regra: allowlist curta de formatos que a funcionalidade precisa, conferidos pelo conteúdo; a extensão e o `Content-Type` com que o arquivo é servido são escolhidos por você a partir do formato detectado, nunca copiados da requisição. A restrição de MIME e de tamanho do bucket do Supabase é uma camada útil; o laboratório testa o que ela confere de fato.

O SVG que executa. SVG é XML e aceita `<script>` e atributos como `onload`. Carregado por `<img>`, o navegador não roda script; aberto como documento (alguém clica no link do logo, um `<iframe>`, um `<object>`), roda, na origem de onde foi servido. Se essa origem é a do app, é o XSS armazenado da 2.4 com outra porta de entrada: lê o token do caminho A, chama a API como a vítima. HTML enviado como "anexo" é o mesmo caso. E SVG processado no servidor é XML no parser: XXE (6.2). O otimizador do `next/image` só repassa SVG pelo domínio do app com `dangerouslyAllowSVG`, e a própria documentação avisa por quê. Saídas: recusar SVG, rasterizar para PNG no servidor, ou sanitizar e servir de domínio separado com `Content-Disposition: attachment`.

Onde o arquivo fica. Nunca em pasta pública do app (o `public/` do Next é servido como está). Bucket privado; policy em `storage.objects` por tenant, pelo prefixo do caminho (5.3); o servidor decide o caminho (`loja_id/uuid.png`) e o nome original, saneado, vira só metadado. Upload direto do navegador por URL assinada de upload, emitida depois da checagem de permissão, para um caminho que o servidor escolheu. Para servir: URL assinada com expiração curta (é um bearer: quem tem o link entra até expirar, então não vai para log nem para e-mail longo), ou outro domínio que não tem sessão nenhuma (por isso grandes provedores servem conteúdo de usuário de domínios próprios), ou `Content-Disposition: attachment` com `X-Content-Type-Options: nosniff`, que manda baixar e proíbe o navegador de adivinhar o tipo. `upsert` com policy de UPDATE frouxa deixa um usuário sobrescrever o arquivo de outro.

Processamento. Reescrever a imagem (decodificar e codificar de novo, com o sharp) descarta o que foi grudado no arquivo e os metadados, inclusive a localização do EXIF. Limites em três lugares: tamanho do corpo na entrada; pixels, porque um PNG pequeno pode declarar dimensões que estouram a memória ao decodificar (o sharp recusa por padrão acima de 268.402.689 pixels, 0x3FFF ao quadrado); e descompactado, porque um zip de quilobytes pode virar gigabytes, ou ter milhares de entradas. O zip traz ainda outro ataque, o Zip Slip: cada entrada carrega o próprio nome, e quem extrai juntando a pasta de destino com um nome como `../../app/server.js` grava fora dela. É o path traversal da 6.2, agora na escrita, e a correção é a mesma: resolver o caminho de cada entrada e conferir que ficou na pasta, ou ignorar o nome e gerar outro. Processar é superfície: o ImageTragick (2016) dava execução de comando no ImageMagick com uma imagem preparada. Biblioteca atualizada, processo isolado, timeout. Antivírus é camada para o que outros vão baixar (PDF, planilha), não prova de nada.

Listagem e minimização. Bucket listável entrega tudo de uma vez (Tea, 5.3). Nome previsível (`nota-1043.pdf`, `nota-1044.pdf`) é IDOR no storage: UUID dificulta, a policy é que decide. E a pergunta que resolve mais do que todas: você precisa guardar? Foto de documento para verificar identidade cumpre a finalidade no dia da verificação; guarda-se o resultado (verificado, quando, por quem) e apaga-se a foto. É a minimização da LGPD (14.1) aplicada a arquivo.

Sala e oficina. A 2.4 (XSS), a 2.5 (CSP), a 5.3 (policies de Storage, Tea) e a 6.2 (XXE, path traversal) já foram dadas: referencie. Fica para depois: consumo de recursos e limites (7.3), storage pelo lado da nuvem (11.1), LGPD (14.1). Se o aluno fez a 7.3 da trilha de Infraestrutura (armazenamento de objetos), pule a mecânica do bucket e fique no ataque.

## Marcos

`node .claude/scripts/trilha.js milestone 6.4 <id>`:

- `tres-tipos`: ele separa extensão, cabeçalho e conteúdo, e serve com tipo escolhido por ele. *Previsão, antes:* o upload confere que o nome termina em `.png` e que o `Content-Type` é `image/png`; o que o atacante muda para subir um HTML? Caça quem confia no que o cliente declara.
- `svg-executa`: ele sabe quando o SVG roda script e onde. *Conceito:* o logo SVG com `<script>` aparece no topo da loja por `<img>`; o script roda? E quando alguém abre a URL do logo direto, servida pelo domínio do app? Caça quem acha que SVG em `<img>` é o perigo, ou que, por não rodar ali, está seguro.
- `bucket-privado`: ele guarda em bucket privado com caminho gerado no servidor e serve por URL assinada que expira.
- `processar`: ele reescreve a imagem e limita tamanho, pixels e descompactação.
- `minimizar`: ele decide o que nem guardar. *Aplicação:* o Balcão vai verificar a identidade do dono da loja por foto de documento; o que fica guardado depois da verificação, onde e por quanto tempo? Caça quem guarda "por via das dúvidas".

## Caso real

Tea (jul. 2025), aqui pela minimização (a 5.3 viu pela autorização). O app de segurança para encontros guardava selfies e fotos de documento pedidas na verificação de conta; um armazenamento "legado" desprotegido, com dados de antes de fevereiro de 2024, vazou cerca de 72 mil imagens, entre elas cerca de 13 mil selfies e documentos. A empresa já tinha deixado de exigir o documento em 2023, mas as fotos antigas continuavam lá, e muitas traziam a localização no EXIF. Lição: o arquivo que você não guarda não vaza; o requisito acabou, o dado ficou.

## Laboratório

Na oficina, outra janela, Balcão com Supabase Storage local.

1. Ache no Balcão um upload cujo arquivo, quando aberto, executa script. Suba um SVG que prove a execução (um `alert` com `document.domain` basta) e abra a URL dele.
2. Teste a camada do bucket: ligue `allowedMimeTypes` só com `image/png`, suba o SVG declarado como `image/svg+xml` e depois o mesmo arquivo declarado como `image/png`, e anote o que o Storage fez. Esperado: recusa o primeiro e aceita o segundo, porque compara com a lista o tipo declarado, sem abrir o arquivo. Deixe o aluno prever antes. Aberto, o segundo não roda script, porque é servido como o `image/png` declarado; mas o bucket guardou um arquivo que não é PNG.
3. Corrija: tipo pelos magic bytes com allowlist (PNG, JPEG, WebP), SVG recusado ou rasterizado, imagem reescrita, limite de tamanho, bucket privado com caminho gerado no servidor e URL assinada de poucos minutos.
4. Repita o payload; gere uma URL assinada, use-a, espere expirar e use de novo.

Passa se o payload executa antes e é recusado ou inofensivo depois, a URL assinada para de funcionar depois da expiração e ele explica o resultado do passo 2.

Próxima: 6.5, Integridade e deserialização.
