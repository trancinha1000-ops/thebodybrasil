/**
 * The Body Brasil :: Mural de novidades automático
 * Google Apps Script ligado a uma Planilha Google.
 *
 * O que faz:
 *  1. A cada 6 horas, lê os feeds RSS da lista FEEDS.
 *  2. Guarda só as notícias que falam da série (filtro PALAVRAS) na aba "noticias".
 *     Guarda apenas título, fonte, data e link. Nunca copia o texto da matéria.
 *  3. Publica um endereço (Web App) que devolve em JSON as notícias marcadas
 *     como "mostrar" + os posts escritos à mão na aba "manuais".
 *  O site lê esse endereço e monta o mural.
 *  5. Busca entrevistas no YouTube (aba "entrevistas") para a seção Entrevistas do site.
 *     Precisa do serviço "YouTube Data API v3" ativado no editor (veja LEIAME).
 *  4. Recebe os recados do livro de visitas na aba "recados". Eles já entram aprovados
 *     e aparecem no site na hora, menos os que têm palavrão ou link (esses esperam você).
 *
 * Instalação: veja LEIAME.md, na mesma pasta.
 */

// ===== CONFIGURAÇÃO =====
const FEEDS = [
  // Google News em português e em inglês
  'https://news.google.com/rss/search?q=%22The+Body%22+Netflix&hl=pt-BR&gl=BR&ceid=BR:pt-419',
  'https://news.google.com/rss/search?q=%22The+Body%22+Netflix+%22Quinn+Shephard%22&hl=en-US&gl=US&ceid=US:en',
  // Sites citados no mural (feeds RSS públicos)
  'https://www.whats-on-netflix.com/feed/',
  'https://tvline.com/feed/',
  'https://www.thewrap.com/feed/',
  'https://www.justjared.com/feed/'
];

// A notícia entra se o título tiver "the body" E pelo menos uma destas palavras.
// Isso evita notícias sobre outros filmes ou sobre "the body" em outro sentido.
const PALAVRAS = [
  'netflix', 'quinn shephard', 'sofia wylie', 'kristina bogic', 'sara boustany',
  'geena meszaros', 'shirley chen', 'nnamdi asomugha', 'louisa krause',
  'riley keough', 'temporada', 'season'
];

const MOSTRAR_AUTOMATICO = true; // false = cada notícia nova entra oculta até você marcar "mostrar"
const MAX_NO_SITE = 20;          // quantos posts o site recebe

// Entrevistas no YouTube: cada linha vira uma busca. Pessoa = nome exibido no site.
const ENTREVISTAS = [
  { pessoa: 'Quinn Shephard', busca: 'Quinn Shephard interview' },
  { pessoa: 'Sara Boustany',  busca: 'Sara Boustany interview' },
  { pessoa: 'Kristina Bogic', busca: 'Kristina Bogic interview' }
];
// Filtro de canais: o YouTube não informa o selo de verificado pela API, então o script
// aceita um vídeo se o canal estiver na lista abaixo OU se for um canal grande
// (MIN_INSCRITOS ou mais) das categorias de entretenimento, cinema, pessoas ou notícias.
const CANAIS_CONFIAVEIS = [
  'Netflix', 'Netflix Brasil', 'Still Watching Netflix', 'Tudum', 'Variety', 'The Hollywood Reporter',
  'Entertainment Tonight', 'E! News', 'Vanity Fair', 'Teen Vogue', 'Vogue', 'Glamour', 'ELLE', 'Cosmopolitan',
  'Harper\'s BAZAAR', 'W Magazine', 'Interview Magazine', 'Collider', 'Collider Interviews', 'Screen Rant',
  'ScreenSlam', 'Deadline', 'IGN', 'BuzzFeed Celeb', 'PopBuzz', 'Capital FM', 'Access Hollywood', 'People',
  'Just Jared', 'TV Insider', 'Omelete', 'AdoroCinema', 'Papel Pop', 'Pipoca Moderna', 'Gshow'
];
const MIN_INSCRITOS = 100000;
const CATEGORIAS_OK = ['24', '1', '22', '25']; // entretenimento, cinema, pessoas e blogs, notícias

const ENTREVISTAS_AUTOMATICO = true; // false = cada vídeo novo entra oculto até você marcar "mostrar"
const MAX_ENTREVISTAS_NO_SITE = 30;

// ===== NÃO PRECISA MEXER DAQUI PARA BAIXO =====
const ABA_NOTICIAS = 'noticias';
const ABA_MANUAIS = 'manuais';
const COLS = ['data', 'titulo', 'fonte', 'link', 'mostrar', 'sensivel', 'capturado_em'];
const COLS_MANUAIS = ['data', 'titulo', 'texto', 'link', 'fonte', 'mostrar', 'sensivel'];
const ABA_RECADOS = 'recados';
const COLS_RECADOS = ['data', 'nome', 'recado', 'aprovado'];
const MAX_RECADOS_POR_HORA = 30; // trava contra spam
const RECADOS_AUTOMATICO = true;   // true = recado aparece no site na hora (sem precisar marcar "aprovado")
// Recados com estas palavras, ou com links, entram SEM aprovação, para você revisar.
const PALAVRAS_BLOQUEADAS = [
  'porra', 'caralho', 'puta', 'buceta', 'viado', 'arrombad', 'vagabund', 'piranha', 'fdp', 'filho da puta',
  'cuzao', 'cuzão', 'merda', 'vadia', 'macaco', 'retardad', 'nazista', 'pix', 'whatsapp', 'telegram', 'onlyfans'
];
const MAX_RECADOS_NO_SITE = 30;
const CAIXAS = ['mostrar', 'sensivel', 'aprovado'];
const ABA_ENTREVISTAS = 'entrevistas';
const COLS_ENTREVISTAS = ['data', 'pessoa', 'titulo', 'canal', 'video_id', 'link', 'mostrar', 'capturado_em'];

/** Rode uma vez à mão: cria as abas e o gatilho de 6 em 6 horas. */
function configurar() {
  aba_(ABA_NOTICIAS, COLS);
  aba_(ABA_RECADOS, COLS_RECADOS);
  const m = aba_(ABA_MANUAIS, COLS_MANUAIS);
  if (m.getLastRow() === 1) {
    m.appendRow([new Date(), 'The Body Brasil no ar!',
      'Primeira versão do site, ainda em construção. Assine o livro de visitas!', '', '', true, false]);
  }
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'atualizar')
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('atualizar').timeBased().everyHours(6).create();
  atualizar();
}

/** Rode uma vez à mão: cria a aba "entrevistas" e o gatilho de 6 em 6 horas só para ela. */
function configurarEntrevistas() {
  aba_(ABA_ENTREVISTAS, COLS_ENTREVISTAS, true);
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'atualizarEntrevistas')
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('atualizarEntrevistas').timeBased().everyHours(6).create();
  atualizarEntrevistas();
}

/** Busca vídeos no YouTube (os mais relevantes, inclusive antigos, e os mais recentes).
 *  Também completa linhas em que você só colou o link do vídeo na coluna "link". */
function atualizarEntrevistas() {
  const sh = aba_(ABA_ENTREVISTAS, COLS_ENTREVISTAS, true);
  const dados = sh.getDataRange().getValues();
  const vistos = new Set(dados.slice(1).map(r => String(r[4])).filter(String));
  const erros = [];

  // 1) linhas manuais: link colado, resto vazio
  dados.forEach((r, i) => {
    if (i === 0 || r[4] || !r[5]) return;
    const m = String(r[5]).match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/);
    if (!m) return;
    try {
      const v = (YouTube.Videos.list('snippet', { id: m[1] }).items || [])[0];
      if (!v) return;
      const sn = v.snippet;
      sh.getRange(i + 1, 1, 1, COLS_ENTREVISTAS.length).setValues([[
        r[0] || new Date(sn.publishedAt), r[1] || '', r[2] || decodifica_(sn.title), r[3] || decodifica_(sn.channelTitle),
        m[1], 'https://www.youtube.com/watch?v=' + m[1], true, new Date()
      ]]);
      sh.getRange(i + 1, 7).insertCheckboxes();
      vistos.add(m[1]);
    } catch (err) { erros.push('link da linha ' + (i + 1) + ': ' + err); }
  });

  // 2) buscas automáticas
  let n = dados.length;
  while (n > 1 && dados[n - 1][0] === '' && dados[n - 1][5] === '') n--;
  let linha = n + 1, novos = 0;
  ENTREVISTAS.forEach(cfg => {
    const nome = cfg.pessoa.toLowerCase();
    let achou = 0;
    ['relevance', 'date'].forEach(ordem => {
      let res;
      try {
        res = YouTube.Search.list('snippet', { q: cfg.busca, type: 'video', videoEmbeddable: 'true', maxResults: 50, order: ordem });
      } catch (err) { erros.push(cfg.pessoa + ': ' + err); return; }
      const candidatos = (res.items || []).filter(it => {
        const id = it.id && it.id.videoId, sn = it.snippet || {};
        const texto = (decodifica_(sn.title) + ' ' + decodifica_(sn.description) + ' ' + decodifica_(sn.channelTitle)).toLowerCase();
        return id && !vistos.has(id) && texto.indexOf(nome) > -1; // precisa citar a pessoa
      });
      let aprovados;
      try { aprovados = canaisOk_(candidatos); } catch (err) { erros.push('filtro de canais: ' + err); return; }
      candidatos.filter(it => aprovados.has(it.id.videoId)).forEach(it => {
        const id = it.id.videoId, sn = it.snippet || {};
        if (vistos.has(id)) return;
        vistos.add(id);
        if (linha > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 50);
        sh.getRange(linha, 1, 1, COLS_ENTREVISTAS.length).setValues([[
          new Date(sn.publishedAt), cfg.pessoa, decodifica_(sn.title), decodifica_(sn.channelTitle), id,
          'https://www.youtube.com/watch?v=' + id, ENTREVISTAS_AUTOMATICO, new Date()
        ]]);
        sh.getRange(linha, 7).insertCheckboxes();
        linha++; novos++; achou++;
      });
    });
    console.log(cfg.pessoa + ': ' + achou + ' vídeo(s) novo(s)');
  });
  CacheService.getScriptCache().remove('entrevistas');
  console.log('Total de entrevistas novas: ' + novos);
  if (erros.length) throw new Error('Problemas: ' + erros.join(' | '));
}

/** Devolve os ids dos vídeos cujo canal passa no filtro (lista de confiáveis ou canal grande + categoria). */
function canaisOk_(itens) {
  const ok = new Set();
  if (!itens.length) return ok;
  const lista = CANAIS_CONFIAVEIS.map(c => c.toLowerCase());
  const resto = itens.filter(it => {
    if (lista.indexOf(decodifica_(it.snippet.channelTitle).toLowerCase()) > -1) { ok.add(it.id.videoId); return false; }
    return true;
  });
  if (!resto.length) return ok;
  const cats = {};
  (YouTube.Videos.list('snippet', { id: resto.map(it => it.id.videoId).join(','), maxResults: 50 }).items || [])
    .forEach(v => { cats[v.id] = v.snippet.categoryId; });
  const canais = [...new Set(resto.map(it => it.snippet.channelId))];
  const inscritos = {};
  (YouTube.Channels.list('statistics', { id: canais.join(','), maxResults: 50 }).items || [])
    .forEach(c => { inscritos[c.id] = c.statistics.hiddenSubscriberCount ? 0 : Number(c.statistics.subscriberCount || 0); });
  resto.forEach(it => {
    const id = it.id.videoId;
    if ((inscritos[it.snippet.channelId] || 0) >= MIN_INSCRITOS && CATEGORIAS_OK.indexOf(String(cats[id])) > -1) ok.add(id);
  });
  return ok;
}

function entrevistasJson_() {
  const cache = CacheService.getScriptCache();
  let json = cache.get('entrevistas');
  if (!json) {
    const lista = le_(ABA_ENTREVISTAS).filter(r => r.mostrar === true && r.video_id)
      .map(r => ({ data: iso_(r.data), pessoa: String(r.pessoa), titulo: String(r.titulo),
                   canal: String(r.canal), id: String(r.video_id) }))
      .sort((a, b) => b.data.localeCompare(a.data))
      .slice(0, MAX_ENTREVISTAS_NO_SITE);
    json = JSON.stringify({ entrevistas: lista });
    cache.put('entrevistas', json, 1800);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function decodifica_(s) {
  return String(s || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>');
}

/** Busca os feeds e acrescenta as notícias novas na planilha. */
function atualizar() {
  const sh = aba_(ABA_NOTICIAS, COLS);
  const linhas = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, COLS.length).getValues() : [];
  const vistos = new Set(linhas.map(r => normaliza_(r[1])));
  const novos = [];

  FEEDS.forEach(url => {
    let itens = [];
    try { itens = leFeed_(url); } catch (e) { console.warn('Falhou: ' + url + ' :: ' + e); }
    itens.forEach(it => {
      const chave = normaliza_(it.titulo);
      if (!chave || vistos.has(chave) || !relevante_(it.titulo)) return;
      vistos.add(chave);
      novos.push([it.data, it.titulo, it.fonte, it.link, MOSTRAR_AUTOMATICO, false, new Date()]);
    });
  });

  if (novos.length) {
    sh.getRange(sh.getLastRow() + 1, 1, novos.length, COLS.length).setValues(novos);
    sh.getRange(2, 1, sh.getLastRow() - 1, COLS.length).sort({ column: 1, ascending: false });
  }
  CacheService.getScriptCache().remove('json');
  console.log('Notícias novas: ' + novos.length);
}

/** Endereço público que o site lê. ?tipo=recados devolve o livro de visitas. */
function doGet(e) {
  if (e && e.parameter && e.parameter.tipo === 'recados') return recadosJson_();
  if (e && e.parameter && e.parameter.tipo === 'entrevistas') return entrevistasJson_();
  const cache = CacheService.getScriptCache();
  let json = cache.get('json');
  if (!json) {
    const posts = []
      .concat(le_(ABA_NOTICIAS).filter(r => r.mostrar === true).map(r => ({
        data: iso_(r.data), titulo: String(r.titulo), texto: '', link: String(r.link),
        fonte: String(r.fonte), sensivel: r.sensivel === true, tipo: 'auto'
      })))
      .concat(le_(ABA_MANUAIS).filter(r => r.mostrar === true).map(r => ({
        data: iso_(r.data), titulo: String(r.titulo), texto: String(r.texto || ''), link: String(r.link || ''),
        fonte: String(r.fonte || ''), sensivel: r.sensivel === true, tipo: 'manual'
      })))
      .filter(p => p.titulo && p.data)
      .sort((a, b) => b.data.localeCompare(a.data))
      .slice(0, MAX_NO_SITE);
    json = JSON.stringify({ atualizado: new Date().toISOString(), posts: posts });
    cache.put('json', json, 1800);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

/** Recebe um recado do livro de visitas. Entra sempre como NÃO aprovado. */
function doPost(e) {
  let ok = false;
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.site) return resposta_(true); // campo-isca: robôs preenchem, pessoas não veem
    const nome = limpa_(d.nome, 40), recado = limpa_(d.recado, 400);
    if (!nome || !recado) return resposta_(false);
    const cache = CacheService.getScriptCache();
    const conta = Number(cache.get('recados_hora') || 0);
    if (conta >= MAX_RECADOS_POR_HORA) return resposta_(false);
    lock.waitLock(10000);
    // Grava na primeira linha vazia da coluna A (as caixinhas vazias contam como
    // conteúdo, então appendRow jogaria o recado lá para a linha 1002).
    const sh = aba_(ABA_RECADOS, COLS_RECADOS);
    const colA = sh.getRange(1, 1, sh.getMaxRows(), 1).getValues();
    let n = colA.length;
    while (n > 1 && colA[n - 1][0] === '') n--;
    const linha = n + 1;
    if (linha > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 50);
    sh.getRange(linha, 1, 1, 4).setValues([[new Date(), nome, recado, RECADOS_AUTOMATICO && !suspeito_(nome + ' ' + recado)]]);
    sh.getRange(linha, 4).insertCheckboxes();
    cache.put('recados_hora', String(conta + 1), 3600);
    cache.remove('recados');
    ok = true;
  } catch (err) {
    console.warn('Recado recusado: ' + err);
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
  return resposta_(ok);
}

function recadosJson_() {
  const cache = CacheService.getScriptCache();
  let json = cache.get('recados');
  if (!json) {
    const lista = le_(ABA_RECADOS).filter(r => r.aprovado === true)
      .map(r => ({ data: iso_(r.data), nome: String(r.nome), recado: String(r.recado) }))
      .sort((a, b) => b.data.localeCompare(a.data))
      .slice(0, MAX_RECADOS_NO_SITE);
    json = JSON.stringify({ recados: lista });
    cache.put('recados', json, 1800);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

/** Quando você edita a planilha (aprova um recado, esconde uma notícia), o site atualiza na hora. */
function onEdit() { CacheService.getScriptCache().removeAll(['json', 'recados', 'entrevistas']); }

// ===== auxiliares =====
function leFeed_(url) {
  const resp = UrlFetchApp.fetch(url, { muteHttpExceptions: true, followRedirects: true });
  if (resp.getResponseCode() !== 200) throw new Error('HTTP ' + resp.getResponseCode());
  const raiz = XmlService.parse(resp.getContentText()).getRootElement();
  const canal = raiz.getChild('channel');
  if (!canal) return [];
  const nomeCanal = texto_(canal, 'title');
  return canal.getChildren('item').slice(0, 50).map(item => {
    let titulo = texto_(item, 'title');
    let fonte = texto_(item, 'source') || nomeCanal;
    // Google News coloca " - Nome do site" no fim do título
    if (url.indexOf('news.google.com') > -1 && fonte && titulo.endsWith(' - ' + fonte)) {
      titulo = titulo.slice(0, -(' - ' + fonte).length);
    }
    const d = new Date(texto_(item, 'pubDate'));
    return { titulo: titulo.trim(), fonte: fonte.trim(), link: texto_(item, 'link').trim(),
             data: isNaN(d) ? new Date() : d };
  });
}

function relevante_(titulo) {
  const t = String(titulo).toLowerCase();
  return t.indexOf('the body') > -1 && PALAVRAS.some(p => t.indexOf(p) > -1);
}

function suspeito_(texto) {
  const t = String(texto).toLowerCase();
  if (/https?:|www\.|\.com|@\w/.test(t)) return true;
  return PALAVRAS_BLOQUEADAS.some(p => t.indexOf(p) > -1);
}

function resposta_(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(ContentService.MimeType.JSON);
}

// Corta o tamanho, tira quebras extras e impede que o texto vire fórmula na planilha.
function limpa_(s, max) {
  let t = String(s || '').replace(/[\u0000-\u0009\u000B-\u001F]/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, max);
  if (/^[=+\-@]/.test(t)) t = "'" + t;
  return t;
}

function texto_(el, nome) { const c = el.getChild(nome); return c ? c.getText() : ''; }
function normaliza_(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9à-ú]+/g, ' ').trim(); }
function iso_(d) { const x = d instanceof Date ? d : new Date(d); return isNaN(x) ? '' : x.toISOString(); }

function aba_(nome, cols, semCaixasPrevias) {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(nome);
  if (!sh) {
    sh = ss.insertSheet(nome);
    sh.appendRow(cols);
    sh.setFrozenRows(1);
    if (!semCaixasPrevias) CAIXAS.forEach(nomeCol => {
      const c = cols.indexOf(nomeCol) + 1;
      if (c > 0) sh.getRange(2, c, 1000, 1).insertCheckboxes();
    });
  }
  return sh;
}

function le_(nome) {
  const sh = SpreadsheetApp.getActive().getSheetByName(nome);
  if (!sh || sh.getLastRow() < 2) return [];
  const v = sh.getDataRange().getValues();
  const cab = v.shift();
  return v.map(r => Object.fromEntries(cab.map((c, i) => [c, r[i]])));
}
