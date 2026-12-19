# Mural de novidades automático (Google Apps Script)

O script busca notícias sobre a série a cada 6 horas e guarda numa Planilha Google sua.
O site lê essa planilha por um endereço público e monta o mural sozinho.
Você pode esconder qualquer notícia ou escrever posts à mão direto na planilha.

Guarda só **título, fonte, data e link** de cada matéria. O texto da matéria nunca é copiado,
o que segue a regra de "resumir e linkar a fonte" do aviso legal.

## Instalar (uma vez, uns 10 minutos)

1. Crie uma Planilha Google nova, com o nome **The Body Brasil - mural**.
2. Na planilha, abra **Extensões > Apps Script**.
3. Apague o que estiver no editor, cole todo o conteúdo de `Code.gs` e salve.
4. No menu de funções, no topo, escolha **configurar** e clique em **Executar**.
   O Google vai pedir autorização (planilha, acesso à internet e gatilhos). Aceite.
   Isso cria as abas `noticias` e `manuais`, faz a primeira busca e liga a atualização de 6 em 6 horas.
5. Clique em **Implantar > Nova implantação**, tipo **App da Web**:
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa**
   - Clique em Implantar e copie o URL que termina em `/exec`.
6. No `index.html` do site, procure a linha
   `const MURAL_URL='';`
   e cole o URL entre as aspas. Faça o commit no seu GitHub.

Pronto. Ao abrir o site, o mural passa a mostrar a planilha. Se o script falhar ou demorar,
o site mostra os posts fixos que já estão no código.

## Livro de visitas

Os recados do site chegam na aba `recados` da mesma planilha, sempre com a caixa `aprovado` desmarcada.
Só aparecem no site os que você marcar. Para apagar um recado, apague a linha.
O script guarda só data, nome e recado, aceita no máximo 30 recados por hora (trava contra spam)
e ignora envios de robôs com um campo escondido.

## Usar no dia a dia

- **Esconder uma notícia**: na aba `noticias`, desmarque a caixa `mostrar`.
- **Marcar tema sensível**: marque `sensivel` e o post ganha a etiqueta amarela.
- **Post escrito à mão**: na aba `manuais`, preencha uma linha nova (data, título, texto, link e fonte opcionais) e marque `mostrar`.
- **Revisar tudo antes de publicar**: no `Code.gs`, troque `MOSTRAR_AUTOMATICO = true` por `false`. As notícias novas entram ocultas até você marcar.
- **Mudar fontes ou palavras do filtro**: edite as listas `FEEDS` e `PALAVRAS` no topo do `Code.gs`.
- **Recados**: entram já aprovados e aparecem no site na hora. Os que têm palavrão ou link entram com `aprovado` desmarcado, para você revisar. A lista fica em `PALAVRAS_BLOQUEADAS`; para voltar a aprovar tudo à mão, troque `RECADOS_AUTOMATICO = true` por `false`.
- **Esconder um recado**: desmarque `aprovado` ou apague a linha.
- **Atualizar na hora**: no editor do Apps Script, execute `atualizar`.

## Se você mudar o código depois

Depois de editar o `Code.gs`, vá em **Implantar > Gerenciar implantações > editar (lápis) > Versão: Nova versão**.
Assim o URL `/exec` continua o mesmo e o site não precisa mudar.

## Limites

- Só funciona com o site hospedado (GitHub Pages ou o seu domínio). Na prévia do Claude o navegador bloqueia a busca, então lá aparecem só os posts fixos.
- O filtro procura "the body" junto com "netflix", nome do elenco ou "temporada" no título. Uma notícia ou outra pode escapar ou entrar errada; por isso existe a caixa `mostrar`.
- A cota gratuita do Google sobra para isso (4 buscas por dia).

## Entrevistas (YouTube)

O script procura no YouTube, de 6 em 6 horas, entrevistas e podcasts com as pessoas da lista
`ENTREVISTAS` (hoje: Quinn Shephard, Sara Boustany e Kristina Bogic) e guarda na aba `entrevistas`.
Só entra vídeo que cita o nome da pessoa no título ou na descrição e que o dono deixou incorporar.
Além disso, o canal precisa estar na lista `CANAIS_CONFIAVEIS` ou ter pelo menos `MIN_INSCRITOS`
(100 mil) inscritos e postar em entretenimento, cinema, pessoas ou notícias. O YouTube não informa
o selo de verificado pela API, então essa é a forma de deixar só canais grandes e de imprensa.
O site mostra o player do próprio YouTube, com o nome do canal. Nenhum vídeo é baixado.

Ativar (uma vez):
1. No editor do Apps Script, cole o `Code.gs` novo e salve.
2. Na barra da esquerda, clique no **+** ao lado de **Serviços**, escolha **YouTube Data API v3** e clique em **Adicionar**.
3. Escolha a função **configurarEntrevistas** e clique em **Executar**. Autorize o acesso ao YouTube.
4. **Implantar > Gerenciar implantações >** lápis **> Versão: Nova versão > Implantar**.

No dia a dia:
- **Esconder um vídeo**: desmarque `mostrar` na aba `entrevistas`.
- **Adicionar um vídeo à mão**: numa linha vazia da aba `entrevistas`, escreva o nome em `pessoa` e cole o link do YouTube em `link`. Rode `atualizarEntrevistas` (ou espere até 6 horas) e o script completa o resto.
- **Buscar de novo agora**: rode `atualizarEntrevistas`. O registro de execução mostra quantos vídeos achou para cada pessoa; se der problema, aparece uma mensagem em vermelho.
- **Liberar um canal**: acrescente o nome exato do canal em `CANAIS_CONFIAVEIS`. Salve e reimplante.
- **Acrescentar uma pessoa**: no topo do `Code.gs`, copie uma linha de `ENTREVISTAS` e troque o nome. Salve e reimplante.
- A cota grátis do YouTube é de 10 mil unidades por dia; o script usa umas 2.400.
