# Referências, aula 6.4

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Quase tudo em inglês; URLs abertas em 14/12/2026. A documentação do Supabase muda com frequência: antes de citar nome de função ou opção de bucket, abra a página. Os números e o código do marco `processar` foram executados com sharp 0.35.6 e file-type no Node 24, e a tabela do `svg-executa` foi conferida no Chrome. A troca de `text/html` por `text/plain` está no código do Storage do Supabase (`normalizeContentType`, em `src/storage/renderer/renderer.ts`), lido na mesma data. O caso Tea já apareceu na 5.3; pergunte se o aluno lembra antes de recontar.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `tres-tipos`**

- **OWASP, *File Upload Cheat Sheet*** — OWASP Cheat Sheet Series · ~15 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html
  As camadas da aula na ordem: validação de extensão, de `Content-Type` e de assinatura do arquivo, saneamento do nome, limite de tamanho e local de armazenamento.

- **PortSwigger Web Security Academy, *File upload vulnerabilities*** — PortSwigger · ~20 min de leitura
  https://portswigger.net/web-security/file-upload
  Como o atacante passa por validação de tipo mal feita (cabeçalho, extensão, conteúdo) e o pior caso no servidor, o web shell, com labs.

- **OWASP ASVS 5.0.0, capítulo V5 File Handling** — GitHub do OWASP, mai/2025 · ~5 min de leitura
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x14-V5-File-Handling.md
  Os requisitos que a aula cita, com o nível de cada um: conteúdo que combina com a extensão (5.2.2), limite do descompactado (5.2.3), limite de pixels (5.2.6), caminho gerado pelo servidor (5.3.2) e Zip Slip (5.3.3).

**marco `svg-executa`**

- **Next.js, *Image Component* — seção `dangerouslyAllowSVG`** — documentação oficial · ~2 min (a seção)
  https://nextjs.org/docs/app/api-reference/components/image#dangerouslyallowsvg
  O próprio framework explica: SVG aceita `<script>`, o otimizador serve pela origem do app, e SVG não confiável nessa origem é vulnerabilidade sem `contentDispositionType` e CSP. Desde o Next.js 15, `contentDispositionType` já vem como `attachment`; antes disso era preciso ligar. A recomendação é `unoptimized`.

- **Next.js, *November 2026 Security Release*, item "SVG rejection bypass in Image Optimization"** — nextjs.org, 03/11/2026 · ~2 min (o item)
  https://nextjs.org/blog/november-2026-security-release
  O caso recente: uma imagem tomada por AVIF passava pela recusa de SVG e chegava ao decodificador do servidor. Corrigido no 16.4.5 e no 15.5.29. O aviso diz que a falha, sozinha, não demonstra XSS nem execução de código; não exagere.

**marco `bucket-privado`**

- **Supabase, *Storage Access Control*** — documentação oficial · ~8 min de leitura
  https://supabase.com/docs/guides/storage/security/access-control
  Policies em `storage.objects` e as funções auxiliares como `storage.foldername()`, que permitem amarrar o caminho do arquivo ao tenant.

- **Supabase, *createSignedUrl*** — referência do supabase-js · ~2 min
  https://supabase.com/docs/reference/javascript/storage-from-createsignedurl
  A URL assinada com tempo de expiração em segundos, para servir objeto de bucket privado.

- **Supabase, *createSignedUploadUrl*** — referência do supabase-js · ~2 min
  https://supabase.com/docs/reference/javascript/storage-from-createsigneduploadurl
  O upload direto do navegador para um caminho que o servidor escolheu e autorizou.

- **Supabase, *Creating Buckets* — seção "Restricting uploads"** — documentação oficial · ~3 min
  https://supabase.com/docs/guides/storage/buckets/creating-buckets
  `allowedMimeTypes` e `fileSizeLimit` por bucket: a camada que o passo 2 do laboratório põe à prova. A lista é comparada com o tipo declarado no upload, não com o conteúdo. Por isso ela precisa ter o formato que o seu código grava, não o que o usuário envia.

- **Supabase, *Storage permissions*** — documentação oficial · ~3 min
  https://supabase.com/docs/guides/storage/security/permissions
  Que permissão cada operação pede: `upsert` precisa de `SELECT`, `INSERT` e `UPDATE`; listar precisa só de `SELECT`.

- **Supabase, *Serving assets from Storage*** — documentação oficial · ~4 min
  https://supabase.com/docs/guides/storage/serving/downloads
  Os jeitos de entregar um arquivo, o parâmetro de download e a nota de que não se revoga uma URL assinada isolada.

- **MDN, *Content-Disposition*** — MDN Web Docs · ~5 min
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Disposition
  `inline` contra `attachment` e o `filename*` codificado, para o nome original não quebrar o cabeçalho.

- **MDN, *X-Content-Type-Options*** — MDN Web Docs · ~2 min
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Content-Type-Options
  O `nosniff`, que proíbe o navegador de adivinhar o tipo e tratar como HTML o que você declarou como outra coisa.

**marco `processar`**

- **sharp, *Constructor* — opção `limitInputPixels`** — documentação oficial · ~2 min (a opção)
  https://sharp.pixelplumbing.com/api-constructor/
  O limite de pixels que o sharp aplica por padrão (268.402.689, 0x3FFF ao quadrado), com o aviso de que ele confia nas dimensões declaradas no arquivo.

- **Snyk, *Zip Slip Vulnerability*** — security.snyk.io, divulgado em 05/06/2018 · ~4 min de leitura
  https://security.snyk.io/research/zip-slip-vulnerability
  A página da divulgação: o nome do item que sai da pasta, o código vulnerável e a conferência que corrige, em várias linguagens.

- **ImageTragick** — página da divulgação, 2016 · ~5 min de leitura
  https://imagetragick.com/
  O caso em que processar a imagem era o ataque: falhas no ImageMagick (CVE-2016-3714 e outras) davam execução de comando com uma imagem preparada.

**marco `minimizar`**

- **Simon Willison, *Official statement from Tea on their data leak*** — simonwillison.net, 26/07/2025 · ~3 min de leitura
  https://simonwillison.net/2025/Jul/26/official-statement-from-tea/
  A nota da empresa citada e comentada: cerca de 72 mil imagens, 13 mil delas selfies e documentos da verificação; o documento deixou de ser exigido em 2023 e as fotos antigas ficaram; EXIF com localização.

O Willison também desmonta a leitura "foi vibe coding": o código é anterior a fevereiro de 2024. Use isso, porque a lição da aula é de decisão sobre o dado, não de ferramenta.

## Sugeridas

Regra do relógio: o curto (até uns cinco minutos ou um trecho recortado) pode pausar a aula colado ao marco; o longo, um só, no fechamento.

**marco `tres-tipos`**

- **The Cyber Mentors (TCM Security), *Web Application Hacking - File Upload Attacks Explained*, trecho "File uploads primer"** — YouTube · vídeo de 17:23, trecho de cerca de 3 min, de 0:40 a 3:33
  https://www.youtube.com/watch?v=YAFVGQ-lBoM&t=40s&hl=en&persist_hl=1
  O capítulo de introdução do vídeo ("File uploads primer"), uma visão geral do ataque por upload antes da parte prática.

Ofereça depois da pergunta de previsão do marco. Corte em 3:33: dali em diante o vídeo resolve um laboratório próprio ("Lab 1: Popcorn"), que não é desta aula.

Não há material longo para o fechamento: o laboratório no Balcão é o fechamento.
