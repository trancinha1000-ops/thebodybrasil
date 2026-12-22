/* Quiz "Quem é você em The Body" · The Body Brasil
   Tudo roda no navegador da pessoa: nenhuma resposta é enviada ou guardada.

   PARA EDITAR
   - PERSONAGENS: textos de cada resultado.
   - PERGUNTAS: em cada resposta, "p" lista quem ela favorece. A primeira da lista vale 3 pontos, as outras valem 2.
     Cada personagem aparece uma vez por pergunta, para ninguém sair mais que as outras.
   - Leo e Padre Franklin têm o:1 para o texto sair no masculino.
   - Em caso de empate, vale a resposta mais recente. */
window.TBBQuiz=(()=>{
const ARROBA='@the_bodybrasil',SITE='https://thebodybrasil.com.br/';
const PERSONAGENS={
 anya:{n:'Anya',s:'Anya Butler',e:'a capitã da auréola torta',t:['líder','popular','dividida'],
  x:'Você chega e o rolê ajeita a postura. Por fora, plena. Por dentro, 47 abas abertas e uma guerra santa entre o que esperam de você e o que você quer de verdade. Pode descer do altar um pouquinho, tá?',
  d:'elise',f:'99% anjo, 1% não me pergunte'},
 elise:{n:'Elise',s:'Elise Zakaria',e:'língua afiada, coração leal',t:['leal','intensa','sem medo de sentir'],
  x:'Quem não te conhece acha que você morde. Quem conhece tem certeza, mas sabe que você atravessa o inferno de salto por quem ama. Sente tudo até o talo, fala o que pensa e não vai pedir desculpa. Nem deve.',
  d:'anya',f:'mexeu com a minha amiga, corre'},
 lisbeth:{n:'Lisbeth',s:'Lisbeth Anderson',e:'a novata que veio para ficar',t:['racional','determinada','misteriosa'],
  x:'Você já ouviu a festa do lado de fora da porta. Aí decidiu que ia entrar, e entrou. Cabeça fria, print salvo e plano pra cada noite. No fundo, você só quer um lugar que seja seu. Mas isso a gente não conta.',
  d:'leo',f:'cheguei agora e já sei de tudo'},
 maddie:{n:'Maddie',s:'Maddie Delaney',e:'a amiga que todo mundo merece',t:['doce','honesta','cuidadosa'],
  x:'É pra você que ligam às 3 da manhã, e você atende. Cuida, escuta e fala a real sem humilhar ninguém. Só tem um detalhe, gata: anjo da guarda também precisa de colo. E de dormir.',
  d:'grace',f:'avisa quando chegar em casa'},
 grace:{n:'Grace',s:'Grace Franklin',e:'santa até prova em contrário',t:['devota','gentil','surpreendente'],
  x:'Você sorri, diz amém e todo mundo acha que já te entendeu. Deixa acharem. Quietinha desse jeito, você tem pelo menos três histórias que fariam o grupo cair da cadeira. A gente espera o seu tempo.',
  d:'maddie',f:'rezo por você (e sei o que você fez)'},
 bailey:{n:'Bailey',s:'Bailey Bradley',e:'a gêmea que acredita',t:['prática','decidida','intuitiva'],
  x:'Você sabe a hora, o endereço e quem tá mentindo que já saiu de casa. Pé no chão, até sentir aquela coisa que não dá pra explicar. Aí esquece: você viu, você sabe, e ninguém te tira isso da cabeça.',
  d:'brit',f:'eu sei o que eu vi'},
 brit:{n:'Brit',s:'Brit Bradley',e:'a gêmea que duvida',t:['cética','sensível','precavida'],
  x:'Você já pensou em tudo que pode dar errado, em ordem alfabética. Não acredita em fantasma, mas dorme de luz acesa, por via das dúvidas. Cobra prova de tudo e não larga a sua dupla por nada.',
  d:'bailey',f:'tá, mas cadê o print?'},
 claire:{n:'Claire',s:'Claire',e:'linda, livre e sem filtro',t:['confiante','despreocupada','sem filtro'],
  x:'O mundo acabando e você retocando o gloss. Fala o que todo mundo pensou, ri na hora errada e, quando gosta de alguém, o rolê inteiro fica sabendo. Vergonha? Nunca foi apresentada.',
  d:'katie',f:'desculpa o atraso, eu tava linda'},
 katie:{n:'Katie',s:'Katie Fraser',e:'a calma no meio do apocalipse',t:['engraçada','sarcástica','cética'],
  x:'Todo mundo gritando, vela caindo, e você de camiseta larga perguntando se já pode ir embora. Humor seco, bateria social em 4% e o único neurônio funcionando do grupo. Sem você, ninguém voltava vivo.',
  d:'claire',f:'gente, já deu, né?'},
 olivia:{n:'Olivia',s:'Olivia',e:'o maior coração do time',t:['emotiva','carinhosa','sonhadora'],
  x:'Você sente tudo no volume máximo: ri, chora, bloqueia, desbloqueia e faz as pazes na mesma tarde. E ainda perde o sono pensando no que acham de você. Então anota aí: acham você um amor.',
  d:'maddie',f:'chorei, mas já passou (mentira)'},
 leo:{o:1,n:'Leo',s:'Leo Anderson',e:'o inocente que vê tudo',t:['inocente','observador','de muita fé'],
  x:'Ninguém repara em você no canto, e é por isso que você sabe de tudo. Tem cara de quem não faria mal a uma mosca, fé pra dar e vender e material suficiente pra derrubar o rolê inteiro. Que Deus te segure.',
  d:'lisbeth',f:'eu não tava espiando, eu tava rezando'},
 franklin:{o:1,n:'Padre Franklin',s:'Padre Franklin',e:'o último sensato da paróquia',t:['justo','sensato','paciente'],
  x:'Todo mundo com a tocha na mão e você pedindo pra sentar e explicar direito. Ouve os dois lados, não cai em corrente de grupo e guarda segredo que nem era pra saber. Cansa ser a pessoa adulta do rolê, né?',
  d:'grace',f:'uma surtada de cada vez, por favor'}
};
const PERGUNTAS=[
 {q:'Sexta à noite. Cadê a senhora?',r:[
  {t:'No rolê que eu mesma inventei',p:['anya','claire','elise']},
  {t:'Fofocando em áudio de 9 minutos',p:['bailey','brit','olivia']},
  {t:'De pijama às 21h, sem culpa',p:['maddie','katie','franklin']},
  {t:'Sumida. Não me procurem',p:['leo','grace','lisbeth']}]},
 {q:'Chegou menina nova no rolê. E aí?',r:[
  {t:'Já é minha melhor amiga',p:['olivia','maddie','grace']},
  {t:'Pé atrás até segunda ordem',p:['brit','elise','katie']},
  {t:'Em 10 minutos já achei até o ex',p:['lisbeth','claire','leo']},
  {t:'Passo as regras da casa. Tem regra',p:['franklin','bailey','anya']}]},
 {q:'Sua amiga fez merda. Você...',r:[
  {t:'Nego tudo até o fim por ela',p:['elise','lisbeth','anya']},
  {t:'Falo na cara: foi feio, gata',p:['claire','katie','brit']},
  {t:'Choro mais que ela',p:['olivia','leo','maddie']},
  {t:'Ouço os dois lados. Com print',p:['franklin','grace','bailey']}]},
 {q:'Um minuto pra subir no palco. Você tá...',r:[
  {t:'Contando cabeça: falta quem?',p:['bailey','anya','maddie']},
  {t:'Fazendo piada pra ninguém surtar',p:['katie','claire','elise']},
  {t:'Surtando. Em silêncio, mas surtando',p:['brit','olivia','lisbeth']},
  {t:'Negociando com Deus',p:['grace','leo','franklin']}]},
 {q:'A luz começa a piscar sozinha. Você...',r:[
  {t:'Arrepiei. Isso é um sinal',p:['leo','bailey','grace']},
  {t:'Gente, é a fiação',p:['katie','brit','franklin']},
  {t:'Invento uma lenda e assusto geral',p:['elise','lisbeth','claire']},
  {t:'“Tô ótima” (não tô)',p:['anya','olivia','maddie']}]},
 {q:'O que nunca falta na sua bolsa?',r:[
  {t:'Gloss. O resto a gente resolve',p:['claire','anya','elise']},
  {t:'Carregador, remédio e plano B',p:['bailey','brit','franklin']},
  {t:'Lanchinho pra salvar as amigas',p:['maddie','olivia','grace']},
  {t:'Fone, pra fingir que não ouvi',p:['leo','katie','lisbeth']}]},
 {q:'Halloween. Você vai de quê?',r:[
  {t:'Anjo. A ironia é de graça',p:['grace','anya','olivia']},
  {t:'Diabinha, óbvio',p:['elise','claire','lisbeth']},
  {t:'Dupla com a amiga, ou nem vou',p:['brit','bailey','maddie']},
  {t:'Lençol com dois furos e tchau',p:['katie','leo','franklin']}]},
 {q:'O que mais falam de você pelas costas?',r:[
  {t:'Que eu mando em todo mundo',p:['anya','bailey','claire']},
  {t:'Que eu não tenho filtro nenhum',p:['elise','katie','brit']},
  {t:'Que eu sou a mãe do grupo',p:['franklin','maddie','olivia']},
  {t:'Que eu sei demais. E sei mesmo',p:['lisbeth','grace','leo']}]}
];
function calcula(resp){
 const pts={},ult={};for(const k in PERSONAGENS){pts[k]=0;ult[k]=[]}
 resp.forEach((r,i)=>PERGUNTAS[i].r[r].p.forEach((k,j)=>{pts[k]+=j?2:3;ult[k].unshift(j?1:2)}));
 const maior=Math.max(...Object.values(pts));let emp=Object.keys(pts).filter(k=>pts[k]===maior);
 for(let i=PERGUNTAS.length-1;i>=0&&emp.length>1;i--){
  const peso=k=>{const j=PERGUNTAS[i].r[resp[i]].p.indexOf(k);return j<0?0:j===0?2:1};
  const m=Math.max(...emp.map(peso));emp=emp.filter(k=>peso(k)===m)}
 return emp[0]}
return{ARROBA,SITE,PERSONAGENS,PERGUNTAS,calcula};
})();

/* ===== tela ===== */
if(typeof document!=='undefined')window.TBBQuiz.liga=ir=>{
const {PERSONAGENS:P,PERGUNTAS:Q,calcula,ARROBA,SITE}=window.TBBQuiz,cx=document.getElementById('quiz-caixa');
const art=g=>(g.o?'o ':'a ')+g.n;
let resp=[],meu=null,foco=false;
try{meu=sessionStorage.getItem('tbb_quiz')}catch(e){}
const noAr=/(^|\.)thebodybrasil\.com\.br$|\.github\.io$/.test(location.hostname);
const telefone=(visor,teclas)=>`<div class="flip"><div class="flip-tampa strass-rosa"><div class="flip-in"><span class="flip-som" aria-hidden="true"></span><div class="visor">${visor}</div></div></div>
 <div class="flip-dobra strass" aria-hidden="true"></div><div class="flip-base strass-rosa"><div class="flip-in">${teclas}</div></div></div>`;
function inicio(){
 cx.innerHTML=telefone(`<div class="v-topo"><span>TBB</span><span>31/10/2004</span></div><p class="v-msg">1 nova mensagem</p><h2 class="v-q" tabindex="-1">Quem é você em The Body?</h2><p class="v-sub">${Q.length} perguntas, zero piedade.</p>`,
 `<button class="gel comeca" type="button" data-a="comeca">Abrir mensagem</button><p class="small flip-nota">Sem cadastro. Suas respostas morrem neste aparelho.</p>`)}
function pergunta(){
 const i=resp.length,q=Q[i];
 cx.innerHTML=telefone(`<div class="v-topo"><span>${i+1} de ${Q.length}</span><span class="sinal" aria-hidden="true">${Q.map((_,j)=>`<i class="${j<=i?'on':''}"></i>`).join('')}</span></div><h2 class="v-q" tabindex="-1">${q.q}</h2>`,
 `<div class="teclas">${q.r.map((r,j)=>`<button class="tecla" type="button" data-r="${j}"><b aria-hidden="true">${j+1}</b><span>${r.t}</span></button>`).join('')}</div><button class="volta" type="button" data-a="volta">&lsaquo; ${i?'Pergunta anterior':'Voltar'}</button>`);
 cx.querySelector('.v-q').focus({preventScroll:true})}
let arquivo=null;
function resultado(id){
 const g=P[id],link=SITE+'quiz-'+id,seu=meu===id,img=`quiz-${id}.jpg`;
 const msg=`Eu sou ${art(g)} em The Body: ${g.e}. Me senti ${g.o?'exposto':'exposta'}. Tirou quem?`;
 cx.innerHTML=`<div class="res"><div class="res-cab"><p class="rotulo">${seu?'resultado: você é':'quem te mandou o link é'} ${g.o?'o':'a'}</p><h2 class="brilho rosa" tabindex="-1">${g.n}</h2><p class="res-e">${g.e}</p></div>
 <img class="res-img" src="${img}" width="1080" height="1920" alt="Cartão do resultado: ${g.n}, ${g.e}. ${ARROBA}">
 <div class="res-acoes">${seu?`<div class="botoes"><button class="gel" type="button" data-a="partilha">Compartilhar</button><a class="vid" href="${img}" data-via="imagem" download="eu-sou-${id}-the-body-brasil.jpg">Baixar imagem</a></div>
  <div class="botoes"><a class="vid" data-via="whatsapp" href="https://wa.me/?text=${encodeURIComponent(msg+' '+link)}" target="_blank" rel="noopener">WhatsApp</a><a class="vid" data-via="x" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(msg+' '+ARROBA)}&url=${encodeURIComponent(link)}" target="_blank" rel="noopener">X</a><button class="vid" type="button" data-a="copia">Copiar link</button></div>
  <p class="small">Nos stories: posta a imagem, cola o link na figurinha e marca ${ARROBA} que a gente reposta.</p>${noAr?'':'<p class="small">Nesta prévia, compartilhar e baixar ficam desligados. No site eles funcionam.</p>'}`
  :`<p class="res-chama">E você, vai encarar?</p><div class="botoes"><button class="gel" type="button" data-a="comeca">Fazer o quiz</button></div>`}
  <p class="small" id="quiz-st" role="status"></p></div>
 <div class="res-txt"><p class="res-x">${g.x}</p><ul class="chips">${g.t.map(t=>`<li>${t}</li>`).join('')}</ul>
  <dl><dt>Seu subnick seria</dt><dd>~*${g.f}*~</dd><dt>Sua dupla no caos</dt><dd>${P[g.d].n}, ${P[g.d].e}</dd></dl>
  <div class="botoes">${seu?'<button class="vid" type="button" data-a="comeca">Não aceito, quero refazer</button>':''}<a class="vid" href="${id}" data-rota="personagem-${id}">Conheça ${art(g)}</a></div></div></div>`;
 /* deixa a imagem pronta, porque o iPhone só abre a janela de compartilhar logo após o toque */
 arquivo=null;if(seu)fetch(img).then(r=>r.ok?r.blob():null).then(b=>{if(b)arquivo=new File([b],`eu-sou-${id}.jpg`,{type:'image/jpeg'})}).catch(()=>{});
 cx.dataset.msg=msg;cx.dataset.link=link;if(foco)cx.querySelector('h2').focus({preventScroll:true})}
/* contadores no GoatCounter: só o evento, sem respostas nem dados da pessoa */
const conta=(ev,nome)=>{try{window.goatcounter.count({path:ev,title:nome,event:true})}catch(e){}};
const contaPartilha=via=>{conta('quiz-compartilhou','Quiz: compartilhou');conta('quiz-compartilhou-'+via,'Quiz: compartilhou por '+via)};
const avisa=t=>{const s=document.getElementById('quiz-st');if(s)s.textContent=t};
async function copia(){try{await navigator.clipboard.writeText(cx.dataset.link);contaPartilha('link');avisa('Link copiado! Joga no grupo.')}catch(e){avisa('Copie o link: '+cx.dataset.link)}}
async function partilha(){
 const {msg,link}=cx.dataset;
 try{const f=arquivo&&{files:[arquivo],text:msg+' '+link};
  if(f&&navigator.canShare&&navigator.canShare(f)){await navigator.share(f);contaPartilha('celular')}
  else if(navigator.share){await navigator.share({title:'Quem é você em The Body?',text:msg,url:link});contaPartilha('celular')}
  else await copia()}
 catch(e){if(e.name!=='AbortError')await copia()}}
const topo=()=>{const y=cx.getBoundingClientRect().top;if(y<0)scrollBy({top:y-90,behavior:'instant'})};
function responde(j){resp.push(j);foco=true;
 if(resp.length<Q.length){pergunta();topo()}else{conta('quiz-terminou','Quiz: terminou');meu=calcula(resp);resp=[];try{sessionStorage.setItem('tbb_quiz',meu)}catch(e){}ir('quiz-'+meu)}}
cx.addEventListener('click',e=>{const v=e.target.closest('a[data-via]');if(v)contaPartilha(v.dataset.via);const b=e.target.closest('button');if(!b)return;
 if(b.dataset.r)return responde(+b.dataset.r);
 const a=b.dataset.a;
 if(a==='comeca'){conta('quiz-comecou','Quiz: começou');resp=[];foco=true;emJogo=true;if(naRota)ir('quiz');else pergunta();topo()}
 if(a==='volta'){if(resp.length){resp.pop();pergunta()}else{emJogo=false;inicio()}}
 if(a==='copia')copia();if(a==='partilha')partilha()});
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA/.test(e.target.tagName)||cx.closest('section').hidden)return;
 const b=cx.querySelector(`.tecla[data-r="${e.key-1}"]`);if(b){e.preventDefault();b.click()}});
let emJogo=false,naRota='';
/* chamada pelo index.html a cada troca de página */
return id=>{naRota=id||'';if(id){emJogo=false;resultado(id)}else if(emJogo)pergunta();else inicio()};
};
if(typeof module!=='undefined')module.exports=window.TBBQuiz;
