# The Body Brasil — MVP "Y2K digital" (versão moderna)

Site estático (HTML + imagens). Funciona no GitHub Pages sem build.

## Estrutura
Todos os arquivos ficam soltos na raiz do repositório, sem pastas:
- `index.html` — o site inteiro (texto, estilo e script)
- `personagens.html`, `curiosidades.html`, `mural.html`, `entrevistas.html`, `galeria-de-artes.html`, `livro-de-visitas.html`, `anya.html`, `elise.html`, `lisbeth.html`, `maddie.html`, `grace.html` — cópias do index.html, cada uma com título, descrição e endereço próprios (thebodybrasil.com.br/personagens, /anya...). Elas são geradas: não edite à mão.
- `404.html` — página de "não encontrado" (mostra o início)
- `sitemap.xml` e `robots.txt` — para o Google achar todas as páginas
- `og-*.jpg` — imagens que aparecem quando alguém compartilha o link (WhatsApp, Instagram, X)
- `favicon.png` e `apple-touch-icon.png` — ícone da aba e da tela inicial do celular
- `destaque-ep5.jpg` — capa da página "A série" (cena do ep. 5, Divulgação/Netflix)
- `galeria-*.jpg` — obras da Galeria de artes (domínio público)
- `elenco-lions.jpg` — foto do elenco na seção "A série" (Divulgação/Netflix)
- `anya.png`, `elise.png`, `lisbeth.png`, `maddie.png`, `grace.png` — retratos das personagens (Divulgação/Netflix)
- `apps-script-Code.gs` e `apps-script-LEIAME.md` — cópia do Google Apps Script (roda no Google, não no GitHub)

Os nomes são todos em minúsculas e sem espaço. Não renomeie: o GitHub diferencia maiúsculas de minúsculas.

## Ligar o Apps Script
No `index.html`, procure a linha:

    const MURAL_URL=''; // cole aqui o endereço do Web App (termina em /exec)

e cole o URL do seu Web App entre as aspas, por exemplo:

    const MURAL_URL='https://script.google.com/macros/s/SEU_ID/exec';

Esse mesmo endereço alimenta o mural de novidades, as notícias de cada personagem e o livro de visitas.

## Publicar no GitHub Pages
1. Suba todos os arquivos desta pasta para a raiz do repositório.
2. No repositório: Settings > Pages > Source: "Deploy from a branch", branch `main`, pasta `/ (root)`. Salve.
3. Em 1 ou 2 minutos o site abre em `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.

## Domínio thebodybrasil.com.br (quando o registro sair)
1. Em Settings > Pages > Custom domain, digite `thebodybrasil.com.br` e salve (o GitHub cria o arquivo CNAME).
2. No painel do Registro.br, em DNS, crie quatro registros A para `thebodybrasil.com.br` apontando para
   185.199.108.153, 185.199.109.153, 185.199.110.153 e 185.199.111.153,
   e um CNAME de `www` para `SEU-USUARIO.github.io`.
3. Depois que o DNS propagar, marque "Enforce HTTPS".

## Acrescentar fotos na galeria de uma personagem
Suba a imagem na raiz (nome em minúsculas, sem espaço) e, no `index.html`, procure `const galerias=` e acrescente na lista dela:

    anya:[{src:'anya-ep1.jpg', cred:'Divulgação/Netflix'}],

Use poucas imagens e sempre com crédito.

## Estatísticas de acesso (GoatCounter)
O site conta os acessos com o GoatCounter: grátis para sites sem fins lucrativos, sem cookies e sem banner de consentimento (bom para a LGPD).
1. Crie a conta em https://www.goatcounter.com/signup usando o código `thebodybrasil` (vira thebodybrasil.goatcounter.com).
   Se esse código já estiver em uso, escolha outro e troque a linha `const GC='thebodybrasil';` no `index.html`.
2. No painel do GoatCounter, em Settings, marque "Allow adding visitor counts on your website" e salve.
   Isso faz o contador LCD do livro de visitas mostrar o total real (o número pode levar até 4 horas para atualizar).
3. Os acessos aparecem em https://thebodybrasil.goatcounter.com, separados por página (#sobre, #elenco, #galeria...).

## SEO: editar e gerar as páginas
Toda mudança se faz no `index.html`. Depois peça ao Claude para "gerar as páginas de novo" (ele roda o `gerar-paginas.py` da pasta site-y2k-ferramentas),
e suba TODOS os .html, o sitemap.xml e o robots.txt juntos. Títulos e descrições de cada página ficam no bloco `id="metas"` do index.html.
Links antigos com # (ex.: /#elenco) continuam funcionando e são levados ao endereço novo.

## Google Search Console
1. Entre em https://search.google.com/search-console com sua conta Google e clique em "Adicionar propriedade".
2. Escolha "Domínio", digite `thebodybrasil.com.br` e copie o registro TXT que o Google mostrar.
3. No Registro.br, em DNS, crie um registro TXT para `thebodybrasil.com.br` com esse texto. Volte ao Search Console e clique em "Verificar" (pode levar algumas horas).
4. No menu "Sitemaps", envie `https://thebodybrasil.com.br/sitemap.xml`.
5. Em "Inspeção de URL", cole o endereço de cada página principal e clique em "Solicitar indexação".

## Quiz "Quem é você em The Body?"
- `quiz.js` — perguntas, textos dos resultados e funcionamento; `quiz.css` — visual do celular de flip
- `quiz.html` — página do quiz (thebodybrasil.com.br/quiz)
- `quiz-anya.html`, `quiz-elise.html`... — página de cada resultado, usada no link compartilhado. São geradas, não edite à mão.
- `quiz-anya.jpg`... — cartão de stories (1080x1920); `og-quiz-anya.jpg`... — imagem que aparece junto do link no WhatsApp e no X
- Para mudar um texto ou pergunta, edite o `quiz.js`. Se mudar o nome ou a frase de um resultado, a imagem do cartão também precisa ser refeita.
- Eventos no GoatCounter: `quiz-comecou`, `quiz-terminou`, `quiz-compartilhou` (total) e `quiz-compartilhou-celular`, `-whatsapp`, `-x`, `-link`, `-imagem` (por botão).
- No GoatCounter, os acessos a /quiz-anya, /quiz-elise etc. mostram os resultados mais vistos.

## Personagens novas (dezembro)
- `bailey`, `brit`, `claire`, `katie`, `olivia`, `leo` e `franklin`: página `.html` (gerada), retrato `.webp` e imagem de link `og-*.jpg`. Os textos ficam na lista `garotas` do `index.html`.
