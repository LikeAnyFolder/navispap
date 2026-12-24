function renderSharedQuestions() {
  const randomCode=() => Array.from(crypto.getRandomValues(new Uint8Array(16)),n => n.toString(16).padStart(2,'0')).join('');
  const validCode=value => typeof value==='string' && /^[a-f0-9]{32}$/.test(value);
  let profile={};
  try { profile=JSON.parse(localStorage.getItem('hasta-fin-sala') || '{}'); } catch {}
  const invite=new URL(location.href);
  const invited=invite.searchParams.get('sala');
  if (validCode(invited) && invited!==profile.room) {
    profile={room:invited,author:randomCode(),name:'Mi amor',server:invite.searchParams.get('servidor') || salaServidorPredeterminado || ''};
  }
  if (!validCode(profile.room)) profile.room=randomCode();
  if (!validCode(profile.author)) profile.author=randomCode();
  profile.name=profile.name || 'Yo';
  profile.server=profile.server || salaServidorPredeterminado || '';
  store('hasta-fin-sala',profile);
  if (invited) {
    invite.searchParams.delete('sala'); invite.searchParams.delete('servidor');
    history.replaceState(null,'',invite);
  }
  const status=byId('roomStatus');
  const inviteButton=byId('invitePartner');
  const linkField=byId('inviteLink');
  const games=[
    ['☀','Tenemos una tarde libre. ¿Qué eliges?','Una llamada larguísima','Jugar algo juntos','Salir a caminar hablando'],
    ['☕','Si estuviéramos juntos ahora, ¿qué hacemos?','Nos abrazamos un buen rato','Preparamos algo rico','Nos quedamos conversando'],
    ['♡','¿Qué gesto te hace sentir más querida o querido?','Que me escuchen de verdad','Un mensaje inesperado','Un abrazo sin apuro'],
    ['☾','Antes de dormir prefiero…','Una llamada tranquila','Un mensajito bonito','Desearnos buenas noches con bromas'],
    ['✦','Nuestra cita ideal para el primer día juntos sería…','Un picnic','Pasear sin rumbo','Cocinar en casa'],
    ['♫','Si nuestra relación tuviera una playlist, sonaría más a…','Canciones románticas','Temas para cantar fuerte','Música tranquila de noche'],
    ['☁','Cuando tengo un día difícil, me ayuda más…','Que me escuchen','Reírme un rato','Tener compañía en silencio'],
    ['✉','¿Qué sorpresa te gustaría recibir un día cualquiera?','Una carta escrita para mí','Un audio inesperado','Un plan secreto para los dos'],
    ['☀','¿Qué te gustaría que aprendiéramos juntos?','Una receta nueva','Un juego nuevo','Algo creativo'],
    ['◇','Para nuestra próxima celebración, ¿qué prefieres?','Una cena por videollamada','Una noche de juegos','Un regalo hecho a mano'],
    ['♡','¿Qué recuerdo te gustaría guardar de este regalo?','Las cartas','Las preguntas que nos hicimos','El momento de abrirlo'],
    ['✧','Si pudiéramos elegir un lugar para ver el atardecer…','La playa','Un cerro','Una ventana con lluvia']
  ];
  let pending={};
  try { pending=JSON.parse(localStorage.getItem('hasta-fin-pendientes-'+profile.room) || '{}'); } catch {}
  const displays=[];
  const selected=[];
  const sending=new Set();
  const legacy=make('details','','storyItem');
  legacy.hidden=true;
  legacy.append(make('summary','Respuestas anteriores'));
  const legacyBody=make('div'); legacy.append(legacyBody);
  async function request(action,extra={}) {
    if (!profile.server && location.hostname.endsWith('github.io')) throw Error('Sin servidor');
    const url=new URL(profile.server || location.origin);
    if (!['http:','https:'].includes(url.protocol) || (location.protocol==='https:' && url.protocol!=='https:')) throw Error('Servidor inválido');
    const response=await fetch(url.origin+'/api/answers',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,room:profile.room,...extra})});
    if (!response.ok) throw Error('Sin conexión');
    return (await response.json()).entries;
  }
  function show(entries) {
    const old=entries.filter(entry => entry.index<20);
    let localOld={};
    try { localOld=JSON.parse(localStorage.getItem('hasta-fin-respuestas') || '{}'); } catch {}
    legacyBody.replaceChildren();
    togetherPrompts.forEach((question,i) => {
      const answers=old.filter(entry => entry.index===i);
      if (!answers.length && !localOld[i]) return;
      const block=make('div','','sharedEntry');
      block.append(make('strong',question));
      answers.forEach(entry => block.append(make('p',entry.name+': '+entry.answer)));
      if (localOld[i] && !answers.some(entry => entry.author===profile.author && entry.answer===localOld[i])) block.append(make('p','Borrador de este celular: '+localOld[i]));
      legacyBody.append(block);
    });
    legacy.hidden=!legacyBody.children.length;
    displays.forEach((display,i) => {
      display.replaceChildren();
      const answers=entries.filter(entry => entry.index===i+20);
      const mine=answers.find(entry => entry.author===profile.author);
      if (mine && !pending[i]) selected[i](mine.answer);
      answers.filter(entry => entry.author!==profile.author).forEach(entry => {
        const block=make('div','','sharedEntry');
        block.append(make('strong','Su respuesta ♡'),make('p',entry.answer));
        display.append(block);
      });
    });
  }
  function savePending() { store('hasta-fin-pendientes-'+profile.room,pending); }
  async function send(i,answer) {
    if (sending.has(i)) return;
    sending.add(i);
    pending[i]=answer; savePending();
    selected[i](answer);
    try {
      const entries=await request('save',{author:profile.author,name:profile.name,index:i+20,answer});
      if (pending[i]===answer) { delete pending[i]; savePending(); }
      inviteButton.hidden=false;
      show(entries); status.textContent='Tu respuesta está compartida. Puedes cambiarla cuando quieras.';
    } catch {
      inviteButton.hidden=true;
      status.textContent='Guardado en este celular. Se compartirá cuando vuelva la conexión.';
    } finally { sending.delete(i); }
  }
  games.forEach(([icon,question,...options],i) => {
    const card=make('article','','storyItem coupleQuestion');
    card.append(make('small',icon+'  PREGUNTA '+String(i+1).padStart(2,'0')),make('h3',question));
    const choices=make('div','','coupleChoices');
    const buttons=[];
    const custom=make('details','','customAnswer');
    custom.append(make('summary','Prefiero escribir otra respuesta'));
    const input=make('textarea'); input.maxLength=4000; input.placeholder='Escribe tu idea…'; input.setAttribute('aria-label',question);
    const submit=make('button','Enviar mi respuesta','goldButton');
    const mark=answer => {
      buttons.forEach(button => {
        const active=button.textContent===answer;
        button.classList.toggle('chosen',active); button.setAttribute('aria-pressed',String(active));
      });
      if (!options.includes(answer)) { input.value=answer; custom.open=true; }
    };
    selected.push(mark);
    options.forEach(option => {
      const button=make('button',option,'option');
      button.setAttribute('aria-pressed','false'); button.onclick=() => void send(i,option);
      buttons.push(button); choices.append(button);
    });
    submit.onclick=() => { const answer=input.value.trim(); if (answer) void send(i,answer); else input.focus(); };
    custom.append(input,submit);
    const display=make('div','','sharedEntries'); displays.push(display);
    card.append(choices,custom,display); byId('togetherList').append(card);
    if (pending[i]) mark(pending[i]);
  });
  async function refresh() {
    try {
      let entries=await request('read');
      inviteButton.hidden=false;
      for (const [key,answer] of Object.entries(pending)) {
        entries=await request('save',{author:profile.author,name:profile.name,index:Number(key)+20,answer});
        if (pending[key]===answer) delete pending[key];
      }
      savePending(); show(entries);
      status.textContent='Toca una opción para compartirla con tu pareja.';
    } catch {
      inviteButton.hidden=true;
      status.textContent='Sin conexión compartida por ahora. Tus elecciones se guardan en este celular.';
    }
  }
  inviteButton.onclick=async () => {
    const url=new URL(location.href);
    url.hash='historia'; url.searchParams.set('sala',profile.room);
    if (profile.server) url.searchParams.set('servidor',profile.server);
    linkField.value=url.href; linkField.hidden=false;
    if (navigator.share) {
      try { await navigator.share({title:'Nuestro juego',text:'Ven a jugar conmigo ♡',url:url.href}); return; }
      catch (error) { if (error.name==='AbortError') return; }
    }
    try { await navigator.clipboard.writeText(url.href); status.textContent='Enlace copiado. Envíalo solo a tu pareja.'; }
    catch { linkField.select(); status.textContent='Copia este enlace y envíaselo a tu pareja.'; }
  };
  byId('togetherList').append(legacy);
  void refresh();
  window.addEventListener('online',refresh);
  setInterval(() => { if (!document.hidden && !byId('historia').hidden) void refresh(); },30000);
}


const byId = id => document.getElementById(id);
const pages = ['portada','cartas','historia','poesia','quiz','futuro'];
const collections = [
  ['✉','Cartas de amor','Diez cartas para distintos momentos.','cartas'],
  ['♡','Entre tú y yo','Preguntas para conocernos mejor.','historia'],
  ['❧','Poesía','Diez poemas originales para ti.','poesia'],
  ['✧','El concurso','Música urbana y otros géneros chilenos.','quiz'],
  ['◇','Nuestro futuro','Una carta y un plan para guardar.','futuro']
];
let readLetters = [];
try { readLetters = JSON.parse(localStorage.getItem('hasta-fin-read') || '[]'); } catch {}
function store(key,value) { try { localStorage.setItem(key,JSON.stringify(value)); } catch {} }
function make(tag,text,className) { const element=document.createElement(tag); if (text) element.textContent=text; if (className) element.className=className; return element; }
function navigate(page) {
  if (!pages.includes(page)) page='portada';
  pages.forEach(name => byId(name).hidden=name!==page);
  document.querySelectorAll('.bottomNav button').forEach(button => { button.classList.toggle('active',button.dataset.page===page); button.setAttribute('aria-current',button.dataset.page===page?'page':'false'); });
  if (location.hash !== '#' + page) location.hash=page;
  window.scrollTo(0,0);
}
document.querySelectorAll('[data-page]').forEach(button => button.onclick=() => navigate(button.dataset.page));
window.addEventListener('hashchange',() => navigate(location.hash.slice(1)));
collections.forEach(([symbol,title,description,page]) => {
  const button=make('button','','collection'); button.append(make('span',symbol,'symbol'),make('span','↗','arrow'),make('strong',title),make('small',description));
  button.onclick=() => navigate(page); byId('collections').append(button);
});
function read(title,subtitle,text,source) {
  const content=byId('readerContent'); content.replaceChildren(make('div',subtitle,'eyebrow'),make('h2',title,'readerTitle'));
  if (subtitle.includes('POESÍA')) content.append(make('div',text,'verse'));
  else { const body=make('div','','letterText'); text.split('\n\n').forEach(paragraph => body.append(make('p',paragraph))); content.append(body); }
  if (source) { const link=make('a','Consultar la fuente ↗','source'); link.href=source; link.target='_blank'; link.rel='noopener'; content.append(link); }
  if (subtitle==='CARTA DE NAVIDAD') {
    const index=amorLetters.findIndex(letter => letter[0]===title);
    const footer=make('div','','actions');
    if (index>=0 && index<amorLetters.length-1) {
      const next=make('button','Leer la siguiente carta →','goldButton');
      next.onclick=() => {
        const nextIndex=index+1;
        if (!readLetters.includes(nextIndex)) { readLetters.push(nextIndex); store('hasta-fin-read',readLetters); renderLetters(); }
        read(amorLetters[nextIndex][0],subtitle,amorLetters[nextIndex][1]); byId('reader').scrollTop=0;
      };
      footer.append(next);
    }
    const close=make('button','Cerrar carta','outline'); close.onclick=() => byId('reader').close(); footer.append(close); content.append(footer);
  }
  if (!byId('reader').open) byId('reader').showModal();
}
function renderLetters() {
  const grid=byId('letterGrid'); grid.replaceChildren();
  amorLetters.forEach(([title,text],index) => {
    const card=make('button','','letterCard' + (readLetters.includes(index)?' read':''));
    card.append(make('span',`CARTA ${String(index+1).padStart(2,'0')}`,'number'),make('strong',title),make('small',readLetters.includes(index)?'Leída · volver a abrir':'Abrir sobre ↗'));
    card.onclick=() => { if (!readLetters.includes(index)) { readLetters.push(index); store('hasta-fin-read',readLetters); renderLetters(); } read(title,'CARTA DE NAVIDAD',text); };
    grid.append(card);
  });
}
renderLetters();
byId('firstLetter').onclick=() => { navigate('cartas'); if (!readLetters.includes(0)) { readLetters.push(0); store('hasta-fin-read',readLetters); renderLetters(); } read(amorLetters[0][0],'CARTA DE NAVIDAD',amorLetters[0][1]); };
[['Preparar algo caliente','Dejamos las tazas en la mesa. Por primera vez en mucho rato puedo escucharte sin que la conexión nos interrumpa. Te pregunto cómo estuvo tu día y tenemos tiempo para la respuesta completa.'],['Salir a caminar','Nos abrigamos y salimos sin apuro. Elegimos una calle cualquiera. Cuando empieza a hacer frío, te pregunto si quieres volver o seguir un poco más.'],['Quedarnos conversando','Nos sentamos cerca de la ventana. Hablamos de lo que nos entusiasma y de lo que nos cuesta. Si se hace silencio, nos quedamos ahí hasta que alguno tenga algo que contar.']].forEach(([choice,result]) => {
  const button=make('button',choice+' →','option'); button.onclick=() => { byId('branchResult').textContent=result; }; byId('branchChoices').append(button);
});
renderSharedQuestions();
amorPoems.forEach(([title,text],index) => {
  const card=make('button','','letterCard'); card.append(make('span',`POEMA ${String(index+1).padStart(2,'0')}`,'number'),make('strong',title),make('small','Leer poema ↗'));
  card.onclick=() => read(title,'POESÍA · PARA TI',text); byId('poemGrid').append(card);
});
byId('closeReader').onclick=() => byId('reader').close();
byId('reader').addEventListener('click',event => { if (event.target===byId('reader')) byId('reader').close(); });
byId('finalLetter').onclick=() => read(amorLetters[amorLetters.length-1][0],'CARTA DE NAVIDAD',amorLetters[amorLetters.length-1][1]);
byId('secretStar').onclick=() => read('La estrella que encontraste','MENSAJE ESCONDIDO','Dejé una estrella en el camino para ti. Si pudiera elegir dónde pasar esta Navidad, elegiría estar a tu lado, aunque fuera solo para compartir una taza caliente y hablar hasta quedarnos sin temas.\n\nMientras llega ese día, guarda este pequeño secreto. Cada vez que veas una estrella, tienes una excusa para escribirme y decirme qué estás pensando.');
try { byId('promise').value=JSON.parse(localStorage.getItem('hasta-fin-plan') || '""'); } catch {}
byId('promiseForm').onsubmit=event => { event.preventDefault(); store('hasta-fin-plan',byId('promise').value.trim()); byId('promiseStatus').textContent='Plan guardado en este dispositivo.'; };

function shuffled(values,seed) {
  const result=[...values]; let state=seed;
  for (let index=result.length-1;index>0;index--) {
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    const other=state%(index+1); [result[index],result[other]]=[result[other],result[index]];
  }
  return result;
}
function makeMusicQuestions(topic) {
  const facts=topic==='urbano'?musicFacts.filter(fact => fact[2]==='urbano'):musicFacts;
  const artists=[...new Set(musicFacts.map(fact => fact[1]))];
  return facts.map(([title,artist,genre,slug],index) => {
    const alternatives=shuffled(artists.filter(name => name!==artist && !name.includes(artist) && !artist.includes(name)),index+17).slice(0,3);
    const groupSlugs=['los-prisioneros-2','los-bunkers'];
    const section=groupSlugs.includes(slug)?'grupo':'artista';
    const source=`https://www.musicapopular.cl/${section}/${slug==='polima'?'polima-westcoast':slug}/`;
    if (index%2===1) {
      const otherTitles=shuffled(musicFacts.filter(fact => fact[1]!==artist && !fact[1].split(/, | y /).some(name => artist.includes(name))),index+31).slice(0,3).map(fact => fact[0]);
      return [`Si estás armando una playlist de ${artist}, ¿cuál de estos temas pondrías?`,title,...otherTitles,`«${title}» forma parte del repertorio de ${artist}.`,source];
    }
    return [`Suena «${title}». ¿De quién es?`,artist,...alternatives,`«${title}» corresponde a ${artist}.`,source];
  });
}
let round=null;
function startQuiz(daily) {
  const topic=byId('topic').value;
  const date=new Date(); const day=date.getFullYear()*10000+(date.getMonth()+1)*100+date.getDate();
  const seed=daily?day:Math.floor(Math.random()*4294967296);
  const urbanQuestions=urbanTrivia.map(([question,answer,one,two,three,explanation,slug]) => [question,answer,one,two,three,explanation,`https://www.musicapopular.cl/artista/${slug==='polima'?'polima-westcoast':slug}/`]);
  const extraChile=chileTrivia.map(([question,answer,one,two,three,explanation,source]) => [question,answer,one,two,three,explanation,source]);
  const bank=topic.startsWith('end')?endWorldQuestions(topic):topic==='urbano'?[...makeMusicQuestions(topic),...urbanQuestions]:[...makeMusicQuestions(topic),...urbanQuestions,...extraChile];
  const selected=shuffled(bank,seed).slice(0,daily?5:bank.length);
  round={questions:selected,position:0,score:0,seed,daily,topic,day};
  byId('quizPlay').hidden=false; drawQuestion();
  byId('quizPlay').scrollIntoView({behavior:'smooth',block:'start'});
}
function drawQuestion() {
  const options=byId('quizOptions'); options.replaceChildren(); byId('quizFeedback').replaceChildren(); byId('quizNext').hidden=true;
  if (round.position>=round.questions.length) {
    byId('quizProgress').textContent='Ronda completada'; byId('quizQuestion').textContent=`${round.score} de ${round.questions.length} correctas`;
    options.append(make('p',round.daily?'Vuelve mañana para otro reto diario.':'Puedes comenzar otra ronda con el orden mezclado.')); return;
  }
  const [question,answer,wrongOne,wrongTwo,wrongThree,explanation,source]=round.questions[round.position];
  byId('quizProgress').textContent=`${round.daily?'RETO DIARIO':'RONDA'} · ${round.position+1} / ${round.questions.length} · ${round.score} ACIERTOS`;
  byId('quizQuestion').textContent=question;
  shuffled([answer,wrongOne,wrongTwo,wrongThree],round.seed+round.position*97).forEach(choice => {
    const button=make('button',choice,'option'); button.onclick=() => {
      if (button.disabled) return;
      if (choice===answer) round.score++;
      [...options.children].forEach(option => { option.disabled=true; if (option.textContent===answer) option.classList.add('correct'); });
      if (choice!==answer) button.classList.add('wrong');
      const feedback=byId('quizFeedback'); feedback.append(make('span',(choice===answer?'Correcto. ':'Respuesta correcta · '+answer+'. ')+explanation));
      if (source) { const link=make('a',' Fuente ↗','source'); link.href=source; link.target='_blank'; link.rel='noopener'; feedback.append(link); }
      byId('quizNext').hidden=false;
    }; options.append(button);
  });
}
byId('startQuiz').onclick=() => startQuiz(false);
byId('dailyQuiz').onclick=() => startQuiz(true);
document.querySelectorAll('[data-series-quiz]').forEach(button => {
  button.onclick=() => {
    byId('topic').value=button.dataset.seriesQuiz;
    startQuiz(false);
  };
});
byId('quizNext').onclick=() => { if (round) { round.position++; drawQuestion(); } };
const player=byId('player');
const musicToggle=byId('musicToggle');
const trackStatus=byId('trackStatus');
let trackIndex=0;
let userPaused=false;
let needsGesture=false;
function updateSound() {
  const playing=!player.paused;
  musicToggle.textContent=playing?'Ⅱ':'▶';
  musicToggle.setAttribute('aria-label',playing?'Pausar música':'Reanudar música');
  byId('transport').classList.toggle('playing',playing);
}
async function playMusic() {
  try {
    await player.play();
    needsGesture=false;
    trackStatus.hidden=true;
  } catch (error) {
    if (error.name==='NotAllowedError' && !userPaused) {
      needsGesture=true;
      trackStatus.textContent='Tu navegador pide un primer toque para activar el sonido.';
      trackStatus.hidden=false;
    }
  }
  updateSound();
}
function loadTrack(index,autoplay=false) {
  trackIndex=(index+regaloPlaylist.length)%regaloPlaylist.length;
  const [title,artist,file]=regaloPlaylist[trackIndex];
  player.src='musica/'+encodeURIComponent(file);
  byId('trackNumber').textContent='BANDA SONORA · '+String(trackIndex+1).padStart(2,'0')+' / '+String(regaloPlaylist.length).padStart(2,'0');
  byId('trackTitle').textContent=title;
  byId('trackArtist').textContent=artist;
  trackStatus.hidden=true;
  if (autoplay) { userPaused=false; void playMusic(); }
  else updateSound();
}
musicToggle.onclick=() => {
  if (player.paused) { userPaused=false; void playMusic(); }
  else { userPaused=true; needsGesture=false; player.pause(); trackStatus.hidden=true; }
};
byId('previousTrack').onclick=() => loadTrack(trackIndex-1,true);
byId('nextTrack').onclick=() => loadTrack(trackIndex+1,true);
player.addEventListener('play',updateSound);
player.addEventListener('pause',updateSound);
player.addEventListener('ended',() => loadTrack(trackIndex+1,true));
player.addEventListener('error',() => {
  trackStatus.textContent='No se pudo abrir esta canción.';
  trackStatus.hidden=false;
  updateSound();
});
function activateOnInteraction(event) {
  if (!needsGesture || userPaused || !player.paused || event.target.closest?.('.transport')) return;
  if (event.type==='keydown' && (event.ctrlKey || event.metaKey || event.altKey)) return;
  void playMusic();
}
document.addEventListener('click',activateOnInteraction,true);
document.addEventListener('keydown',activateOnInteraction,true);
loadTrack(0);
void playMusic();
navigate(location.hash.slice(1));
