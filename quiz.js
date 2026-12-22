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
  x:'Todo mundo olha quando você chega, e a sua pose não falha nunca. Por dentro é uma guerra santa entre o que esperam de você e o que você quer de verdade. Só quem chega bem perto percebe.',
  d:'elise',f:'99% anjo, 1% não me pergunte'},
 elise:{n:'Elise',s:'Elise Zakaria',e:'língua afiada, coração leal',t:['leal','intensa','sem medo de sentir'],
  x:'Quem não te conhece acha que você morde. Quem conhece sabe que você atravessaria o inferno de salto por quem ama. Você fala o que pensa, sente até o fim e não pede desculpa por isso.',
  d:'anya',f:'mexeu com a minha amiga, mexeu comigo'},
 lisbeth:{n:'Lisbeth',s:'Lisbeth Anderson',e:'a novata que veio para ficar',t:['racional','determinada','misteriosa'],
  x:'Você já ficou do lado de fora, ouvindo a festa pela porta. Aí decidiu que ia entrar. Cabeça fria, olho aberto e um plano para cada noite. No fundo, você só quer um lugar que seja seu.',
  d:'leo',f:'cheguei agora e já sei de tudo'},
 maddie:{n:'Maddie',s:'Maddie Delaney',e:'a amiga que todo mundo merece',t:['doce','honesta','cuidadosa'],
  x:'Quando as luzes se apagam, é a sua mão que todo mundo procura. Você cuida, escuta e fala a verdade com carinho. Lembrete: até anjo da guarda precisa de colo.',
  d:'grace',f:'se ouvir um barulho, me liga'},
 grace:{n:'Grace',s:'Grace Franklin',e:'santa até prova em contrário',t:['devota','gentil','surpreendente'],
  x:'Você segue as regras, sorri e diz amém. Todo mundo acha que já te entendeu, e você deixa achar. Quem é quietinha assim sempre tem uma história que ainda não contou.',
  d:'maddie',f:'rezo por você (e sei o que você fez)'},
 bailey:{n:'Bailey',s:'Bailey Bradley',e:'a gêmea que acredita',t:['prática','decidida','intuitiva'],
  x:'Você sabe a hora, o lugar e quem está atrasada. É pé no chão até a noite em que sente uma coisa que não dá para explicar. Você viu, você sabe, e ninguém te convence do contrário.',
  d:'brit',f:'eu sei o que eu vi'},
 brit:{n:'Brit',s:'Brit Bradley',e:'a gêmea que duvida',t:['cética','sensível','precavida'],
  x:'Sua cabeça já pensou em tudo que pode dar errado, em ordem alfabética. Você não acredita em fantasma, mas dorme de luz acesa. E não larga a sua dupla por nada.',
  d:'bailey',f:'tá, mas cadê a prova?'},
 claire:{n:'Claire',s:'Claire',e:'linda, livre e sem filtro',t:['confiante','despreocupada','sem filtro'],
  x:'O mundo pode estar acabando e você está retocando o gloss. Fala o que todo mundo pensou, ri na hora errada e não esconde quando gosta de alguém. Vergonha? Não conhece.',
  d:'katie',f:'desculpa o atraso, eu estava linda'},
 katie:{n:'Katie',s:'Katie Fraser',e:'a calma no meio do apocalipse',t:['engraçada','sarcástica','cética'],
  x:'Todo mundo gritando, vela caindo, e você de camiseta larga perguntando se já pode ir embora. Seu humor é seco, seu bom senso é raro, e o grupo não sobreviveria sem você.',
  d:'claire',f:'gente, é só o vento'},
 olivia:{n:'Olivia',s:'Olivia',e:'o maior coração do time',t:['emotiva','carinhosa','sonhadora'],
  x:'Você sente tudo no volume máximo: ri, chora e faz as pazes na mesma tarde. Se importa muito com o que pensam de você. Então anota aí: pensam que você é um amor.',
  d:'maddie',f:'chorei, mas foi de emoção'},
 leo:{o:1,n:'Leo',s:'Leo Anderson',e:'o inocente que vê tudo',t:['inocente','observador','de muita fé'],
  x:'Ninguém repara em você no canto da sala, e é assim que você descobre os segredos. Você acredita em milagre, sente quando tem algo no ar e guarda tudo no seu caderno.',
  d:'lisbeth',f:'eu não estava espiando, eu estava rezando'},
 franklin:{o:1,n:'Padre Franklin',s:'Padre Franklin',e:'o último sensato da paróquia',t:['justo','sensato','paciente'],
  x:'Enquanto a cidade corre com tochas, você pede para todo mundo sentar e explicar direito. Escuta os dois lados, desconfia da pressa e carrega segredos que não são seus.',
  d:'grace',f:'uma de cada vez, por favor'}
};
const PERGUNTAS=[
 {q:'Sexta à noite. Cadê você?',r:[
  {t:'Na festa que eu mesma organizei',p:['anya','claire','elise']},
  {t:'No telefone até a mãe mandar desligar',p:['bailey','brit','olivia']},
  {t:'Filme, pipoca e cama cedo',p:['maddie','katie','franklin']},
  {t:'No quarto, no meu mundinho',p:['leo','grace','lisbeth']}]},
 {q:'Chegou uma menina nova no time. E aí?',r:[
  {t:'Viro amiga dela no primeiro dia',p:['olivia','maddie','grace']},
  {t:'Observo antes de confiar',p:['brit','elise','katie']},
  {t:'Descubro tudo sobre ela até o recreio',p:['lisbeth','claire','leo']},
  {t:'Explico como as coisas funcionam aqui',p:['franklin','bailey','anya']}]},
 {q:'Sua amiga fez besteira. Você...',r:[
  {t:'Protege ela, aconteça o que acontecer',p:['elise','lisbeth','anya']},
  {t:'Fala na cara que foi mal',p:['claire','katie','brit']},
  {t:'Chora junto com ela',p:['olivia','leo','maddie']},
  {t:'Escuta os dois lados primeiro',p:['franklin','grace','bailey']}]},
 {q:'Falta um minuto para subir no palco. Você está...',r:[
  {t:'Conferindo se está todo mundo pronto',p:['bailey','anya','maddie']},
  {t:'Fazendo piada para ninguém surtar',p:['katie','claire','elise']},
  {t:'Quase chorando de nervoso',p:['brit','olivia','lisbeth']},
  {t:'De olhos fechados, rezando baixinho',p:['grace','leo','franklin']}]},
 {q:'As luzes da escola piscam sozinhas. Você...',r:[
  {t:'Sente um arrepio. Isso é um sinal',p:['leo','bailey','grace']},
  {t:'Procura o interruptor',p:['katie','brit','franklin']},
  {t:'Aproveita e inventa uma lenda',p:['elise','lisbeth','claire']},
  {t:'Finge que não está com medo',p:['anya','olivia','maddie']}]},
 {q:'O que não pode faltar na sua mochila?',r:[
  {t:'Gloss e espelhinho',p:['claire','anya','elise']},
  {t:'Agenda com tudo anotado',p:['bailey','brit','franklin']},
  {t:'Bala para dividir com todo mundo',p:['maddie','olivia','grace']},
  {t:'Fone de ouvido e um caderninho',p:['leo','katie','lisbeth']}]},
 {q:'Escolha sua fantasia de Halloween',r:[
  {t:'Anjo, com asa e muito glitter',p:['grace','anya','olivia']},
  {t:'Diabinha, óbvio',p:['elise','claire','lisbeth']},
  {t:'Dupla combinando com a amiga',p:['brit','bailey','maddie']},
  {t:'Lençol com dois furos e pronto',p:['katie','leo','franklin']}]},
 {q:'O que mais falam de você?',r:[
  {t:'Que eu nasci para liderar',p:['anya','bailey','claire']},
  {t:'Que eu sou sincera até demais',p:['elise','katie','brit']},
  {t:'Que eu cuido de todo mundo',p:['franklin','maddie','olivia']},
  {t:'Que eu sei mais do que conto',p:['lisbeth','grace','leo']}]}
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
 cx.innerHTML=telefone(`<div class="v-topo"><span>TBB</span><span>31/10/2004</span></div><p class="v-msg">1 nova mensagem</p><h2 class="v-q" tabindex="-1">Descubra quem é você em The Body</h2><p class="v-sub">${Q.length} perguntas. Leva um minutinho.</p>`,
 `<button class="gel comeca" type="button" data-a="comeca">Abrir mensagem</button><p class="small flip-nota">Sem cadastro. Suas respostas ficam só neste aparelho.</p>`)}
function pergunta(){
 const i=resp.length,q=Q[i];
 cx.innerHTML=telefone(`<div class="v-topo"><span>${i+1} de ${Q.length}</span><span class="sinal" aria-hidden="true">${Q.map((_,j)=>`<i class="${j<=i?'on':''}"></i>`).join('')}</span></div><h2 class="v-q" tabindex="-1">${q.q}</h2>`,
 `<div class="teclas">${q.r.map((r,j)=>`<button class="tecla" type="button" data-r="${j}"><b aria-hidden="true">${j+1}</b><span>${r.t}</span></button>`).join('')}</div><button class="volta" type="button" data-a="volta">&lsaquo; ${i?'Pergunta anterior':'Voltar'}</button>`);
 cx.querySelector('.v-q').focus({preventScroll:true})}
let arquivo=null;
function resultado(id){
 const g=P[id],link=SITE+'quiz-'+id,seu=meu===id,img=`quiz-${id}.jpg`;
 const msg=`Eu sou ${art(g)} em The Body: ${g.e}. E você?`;
 cx.innerHTML=`<div class="res"><div class="res-cab"><p class="rotulo">${seu?'resultado: você é':'quem te mandou o link é'} ${g.o?'o':'a'}</p><h2 class="brilho rosa" tabindex="-1">${g.n}</h2><p class="res-e">${g.e}</p></div>
 <img class="res-img" src="${img}" width="1080" height="1920" alt="Cartão do resultado: ${g.n}, ${g.e}. ${ARROBA}">
 <div class="res-acoes">${seu?`<div class="botoes"><button class="gel" type="button" data-a="partilha">Compartilhar</button><a class="vid" href="${img}" data-via="imagem" download="eu-sou-${id}-the-body-brasil.jpg">Baixar imagem</a></div>
  <div class="botoes"><a class="vid" data-via="whatsapp" href="https://wa.me/?text=${encodeURIComponent(msg+' '+link)}" target="_blank" rel="noopener">WhatsApp</a><a class="vid" data-via="x" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(msg+' '+ARROBA)}&url=${encodeURIComponent(link)}" target="_blank" rel="noopener">X</a><button class="vid" type="button" data-a="copia">Copiar link</button></div>
  <p class="small">Nos stories: poste a imagem e cole o link no adesivo de link.</p>${noAr?'':'<p class="small">Nesta prévia, compartilhar e baixar ficam desligados. No site eles funcionam.</p>'}`
  :`<p class="res-chama">E você, quem seria?</p><div class="botoes"><button class="gel" type="button" data-a="comeca">Fazer o quiz</button></div>`}
  <p class="small" id="quiz-st" role="status"></p></div>
 <div class="res-txt"><p class="res-x">${g.x}</p><ul class="chips">${g.t.map(t=>`<li>${t}</li>`).join('')}</ul>
  <dl><dt>Seu subnick seria</dt><dd>~*${g.f}*~</dd><dt>Sua dupla na série</dt><dd>${P[g.d].n}, ${P[g.d].e}</dd></dl>
  <div class="botoes">${seu?'<button class="vid" type="button" data-a="comeca">Refazer o quiz</button>':''}<a class="vid" href="${id}" data-rota="personagem-${id}">Conheça ${art(g)}</a></div></div></div>`;
 /* deixa a imagem pronta, porque o iPhone só abre a janela de compartilhar logo após o toque */
 arquivo=null;if(seu)fetch(img).then(r=>r.ok?r.blob():null).then(b=>{if(b)arquivo=new File([b],`eu-sou-${id}.jpg`,{type:'image/jpeg'})}).catch(()=>{});
 cx.dataset.msg=msg;cx.dataset.link=link;if(foco)cx.querySelector('h2').focus({preventScroll:true})}
/* contadores no GoatCounter: só o evento, sem respostas nem dados da pessoa */
const conta=(ev,nome)=>{try{window.goatcounter.count({path:ev,title:nome,event:true})}catch(e){}};
const contaPartilha=via=>{conta('quiz-compartilhou','Quiz: compartilhou');conta('quiz-compartilhou-'+via,'Quiz: compartilhou por '+via)};
const avisa=t=>{const s=document.getElementById('quiz-st');if(s)s.textContent=t};
async function copia(){try{await navigator.clipboard.writeText(cx.dataset.link);contaPartilha('link');avisa('Link copiado! Agora é só colar.')}catch(e){avisa('Copie o link: '+cx.dataset.link)}}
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
