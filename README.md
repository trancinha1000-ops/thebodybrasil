# The Body Brasil — fã-site não oficial

Site estático (HTML + imagens). Funciona no GitHub Pages sem build.

## Estrutura
- `index.html` — o site inteiro (texto, estilo e script)
- `img/elenco-lions.jpg` — foto do elenco na seção "A série" (Divulgação/Netflix)
- `img/personagens/*.png` — retratos das 5 personagens (Divulgação/Netflix)
- `apps-script/` — código do Google Apps Script (mural e livro de visitas). Fica só como cópia; ele roda no Google, não no GitHub.
- `.nojekyll` — avisa o GitHub Pages para servir os arquivos como estão

## Ligar o Apps Script
No `index.html`, procure a linha:

    const MURAL_URL=''; // cole aqui o endereço do Web App (termina em /exec)

e cole o URL do seu Web App entre as aspas, por exemplo:

    const MURAL_URL='https://script.google.com/macros/s/SEU_ID/exec';

Esse mesmo endereço alimenta o mural de novidades, as notícias de cada personagem e o livro de visitas.

## Publicar no GitHub Pages
1. Suba todos os arquivos desta pasta para a raiz do repositório (incluindo `.nojekyll`).
2. No repositório: Settings > Pages > Source: "Deploy from a branch", branch `main`, pasta `/ (root)`. Salve.
3. Em 1 ou 2 minutos o site abre em `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.

## Domínio thebodybrasil.com.br (quando o registro sair)
1. Em Settings > Pages > Custom domain, digite `thebodybrasil.com.br` e salve (o GitHub cria o arquivo CNAME).
2. No painel do Registro.br, em DNS, crie quatro registros A para `thebodybrasil.com.br` apontando para
   185.199.108.153, 185.199.109.153, 185.199.110.153 e 185.199.111.153,
   e um CNAME de `www` para `SEU-USUARIO.github.io`.
3. Depois que o DNS propagar, marque "Enforce HTTPS".

## Acrescentar fotos na galeria de uma personagem
Coloque a imagem em `img/` e, no `index.html`, procure `const galerias=` e acrescente na lista dela:

    anya:[{src:'img/anya-ep1.jpg', cred:'Divulgação/Netflix'}],

Use poucas imagens e sempre com crédito.
