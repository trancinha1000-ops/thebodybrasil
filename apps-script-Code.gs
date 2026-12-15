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
 *  4. Recebe os recados do livro de visitas na aba "recados". Cada recado só
 *     aparece no site depois que você marca a caixa "aprovado".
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

// ===== NÃO PRECISA MEXER DAQUI PARA BAIXO =====
const ABA_NOTICIAS = 'noticias';
const ABA_MANUAIS = 'manuais';
const COLS = ['data', 'titulo', 'fonte', 'link', 'mostrar', 'sensivel', 'capturado_em'];
const COLS_MANUAIS = ['data', 'titulo', 'texto', 'link', 'fonte', 'mostrar', 'sensivel'];
const ABA_RECADOS = 'recados';
const COLS_RECADOS = ['data', 'nome', 'recado', 'aprovado'];
const MAX_RECADOS_POR_HORA = 30; // trava contra spam
const MAX_RECADOS_NO_SITE = 30;
const CAIXAS = ['mostrar', 'sensivel', 'aprovado'];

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
    aba_(ABA_RECADOS, COLS_RECADOS).appendRow([new Date(), nome, recado, false]);
    cache.put('recados_hora', String(conta + 1), 3600);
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
function onEdit() { CacheService.getScriptCache().removeAll(['json', 'recados']); }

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

function aba_(nome, cols) {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(nome);
  if (!sh) {
    sh = ss.insertSheet(nome);
    sh.appendRow(cols);
    sh.setFrozenRows(1);
    CAIXAS.forEach(nomeCol => {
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
