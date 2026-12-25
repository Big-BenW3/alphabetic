'use strict';
const $ = (selector,root=document)=>root.querySelector(selector);
const $$ = (selector,root=document)=>[...root.querySelectorAll(selector)];
const esc = value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const byId = new Map(CONCEPTS.map(c=>[c.id,c]));
const subjectById = new Map(SUBJECTS.map(s=>[s.id,s]));
const keyOf = (id,level)=>`${id}:${level}`;
const validKey = key=>typeof key==='string'&&/^[a-z]+-[A-Z]:[012]$/.test(key)&&byId.has(key.split(':')[0]);
const emptyData = ()=>({version:1,theme:'light',bookmarks:[],learned:[],notes:{},compare:[],reflections:{},sessions:[],last:null});
let storageAvailable=true,cacheReady=false,toastTimer,returnRoute='',readerKey=null,returnScroll=0;
let inputMethod='pointer';
const motionQuery=window.matchMedia('(prefers-reduced-motion: reduce)');
const canMove=()=>!motionQuery.matches&&inputMethod!=='keyboard';
const surfaceMotion=new WeakMap();
const pendingDismissals=new Map();
motionQuery.addEventListener('change',event=>{if(event.matches){const finishes=[...pendingDismissals.values()];document.getAnimations().forEach(animation=>animation.cancel());finishes.forEach(finish=>finish());}});
function move(element,keyframes,options={}){
 if(!element||!canMove())return null;
 surfaceMotion.get(element)?.cancel();
 const animation=element.animate(keyframes,{duration:200,easing:'cubic-bezier(.22,1,.36,1)',...options});
 surfaceMotion.set(element,animation);return animation;
}
function presentDialog(dialog){
 hideTooltip();
 pendingDismissals.delete(dialog);surfaceMotion.get(dialog)?.cancel();dialog.classList.remove('closing');
 if(dialog.open)return;
 dialog.showModal();
 move(dialog,[{opacity:0,transform:'translateY(14px) scale(.985)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:230});
}
function dismissDialog(dialog,after){
 if(!dialog.open){after?.();return;}
 const finish=()=>{pendingDismissals.delete(dialog);dialog.classList.remove('closing');dialog.close();after?.();};
 if(!canMove()){surfaceMotion.get(dialog)?.cancel();finish();return;}
 dialog.classList.add('closing');
 pendingDismissals.set(dialog,finish);
 const animation=move(dialog,[{opacity:1,transform:'translateY(0) scale(1)'},{opacity:0,transform:'translateY(6px) scale(.99)'}],{duration:130});
 animation?.finished.then(finish).catch(()=>{});
}
function animateTabs(root,previous,next){
 if(previous===next)return;
 const indicator=root.querySelector('.level-indicator');if(!indicator)return;
 move(indicator,[{transform:`translateX(calc(${previous} * (100% + 3px)))`},{transform:`translateX(calc(${next} * (100% + 3px)))`}],{duration:210});
}
function validateData(input){
 if(!input||typeof input!=='object'||input.version!==1)throw Error('This is not an Alphabetic version 1 backup.');
 const out=emptyData();
 for(const name of ['bookmarks','learned']){
  if(!Array.isArray(input[name])||input[name].some(k=>!validKey(k)))throw Error(`Invalid ${name} in backup.`);
  out[name]=[...new Set(input[name])];
 }
 for(const name of ['notes','reflections']){
  if(!input[name]||typeof input[name]!=='object'||Array.isArray(input[name]))throw Error(`Invalid ${name} in backup.`);
  for(const [key,value] of Object.entries(input[name])){
   const good=name==='notes'?validKey(key):key.split('|').length===2&&key.split('|').every(validKey);
   if(!good||typeof value!=='string'||value.length>10000)throw Error(`Invalid ${name} entry in backup.`);
   if(value)out[name][key]=value;
  }
 }
 if(!Array.isArray(input.compare)||input.compare.length>2||input.compare.some(k=>!validKey(k)))throw Error('Invalid comparison tray.');
 out.compare=[...new Set(input.compare)];
 if(!Array.isArray(input.sessions)||input.sessions.length>500)throw Error('Invalid practice history.');
 out.sessions=input.sessions.map(s=>{
  if(!s||!subjectById.has(s.subject)||![0,1,2].includes(s.level)||!Number.isInteger(s.score)||!Number.isInteger(s.total)||s.total<1||s.total>26||s.score<0||s.score>s.total||typeof s.date!=='string'||!Number.isFinite(Date.parse(s.date)))throw Error('Invalid practice result.');
  return {subject:s.subject,level:s.level,score:s.score,total:s.total,date:s.date};
 });
 out.theme=input.theme==='dark'?'dark':'light';
 out.last=validKey(input.last)?input.last:null;
 return out;
}
let data=emptyData();
let storageMessage='';
try{const raw=localStorage.getItem('alphabetic.v1');if(raw)data=validateData(JSON.parse(raw));localStorage.setItem('alphabetic.probe','1');localStorage.removeItem('alphabetic.probe');}
catch(error){storageAvailable=false;storageMessage='Browser storage is unavailable or the saved data could not be read. Changes will last for this session; export a backup to keep them.';}
const state={view:'library',subject:'math',level:0,letter:'all',savedTab:'bookmarks',quiz:null};
function persist(){
 try{localStorage.setItem('alphabetic.v1',JSON.stringify(data));storageAvailable=true;}
 catch(error){storageAvailable=false;toast('Storage is full or blocked. Export a backup to keep this session.');}
 updateCounts();
}
function toast(message){const el=$('#toast');el.innerHTML=icon(message.startsWith('Import failed')?'info':'check')+'<span>'+esc(message)+'</span>';el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),3200);}
function applyTheme(){document.body.dataset.themeSwitching='';document.body.classList.toggle('dark',data.theme==='dark');$('#theme-button').innerHTML=icon(data.theme==='dark'?'sun':'moon');$('#theme-button').setAttribute('aria-label',data.theme==='dark'?'Switch to light mode':'Switch to dark mode');$('meta[name="theme-color"]').content=data.theme==='dark'?'#131e31':'#365bea';requestAnimationFrame(()=>requestAnimationFrame(()=>delete document.body.dataset.themeSwitching));}
function updateCounts(){
 $('#saved-count').textContent=data.bookmarks.length;
 $('#compare-count').textContent=data.compare.length;
 const dock=$('#comparison-dock');if(dock){
  dock.hidden=!data.compare.length||state.view==='compare';
  const signature=data.compare.join('|')+state.view;
  if(!dock.hidden&&dock.dataset.signature!==signature){dock.dataset.signature=signature;dock.innerHTML=`<span class="dock-symbol">${icon('compare')}</span><span class="dock-copy"><strong>${data.compare.length===2?'Two ideas. A new perspective.':'One idea in your comparison tray.'}</strong><small>${data.compare.map(k=>esc(byId.get(k.split(':')[0]).title)).join(' + ')}</small></span><button class="button" data-view="compare">Compare ${icon('arrow-right')}</button>`;}
 }
}
function baseRoute(){return `${state.view}/${state.subject}/${state.level}/${state.letter}`;}
function go(view,subject=state.subject,level=state.level,letter='all'){
 const hash=`#${view}/${subject}/${level}/${letter}`;
 if(location.hash===hash)route();else location.hash=hash;
}
function levelTabs(level,kind='collection'){
 return `<div class="level-tabs" style="--level:${level}" role="group" aria-label="Learning level"><span class="level-indicator" aria-hidden="true"></span>${LEVELS.map((name,i)=>`<button data-${kind}-level="${i}" class="${i===level?'active':''}" aria-pressed="${i===level}">${name}</button>`).join('')}</div>`;
}
function renderNav(){
 $('#subjects').innerHTML=SUBJECTS.map(s=>`<button data-subject="${s.id}" class="${s.id===state.subject&&state.view==='library'?'active':''}" ${s.id===state.subject&&state.view==='library'?'aria-current="page"':''}><span class="subject-symbol" aria-hidden="true">${icon(s.id)}</span>${s.name}</button>`).join('');
 $$('[data-view]').forEach(button=>{button.classList.toggle('active',button.dataset.view===state.view);if(button.dataset.view===state.view)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');});
 $('#breadcrumb-current').textContent=state.view==='library'?subjectById.get(state.subject).name:({connections:'Connections',compare:'Compare',practice:'Practice',saved:'Saved'})[state.view];
 updateCounts();
}
function card(c,level=state.level,showSubject=false){
 const key=keyOf(c.id,level),saved=data.bookmarks.includes(key),compared=data.compare.includes(key),learned=data.learned.includes(key);
 const excerpt=[c.core,c.example,c.depth][level];
 return `<article class="entry-card" data-entry="${c.id}"><div class="card-top"><span class="letter-tile" aria-hidden="true">${c.letter}</span><div class="card-tools"><button data-compare="${key}" class="${compared?'selected':''}" aria-label="${compared?'Remove':'Add'} ${esc(c.title)} ${LEVELS[level]} ${compared?'from':'to'} comparison" aria-pressed="${compared}" title="Compare">◫</button><button data-save="${key}" class="${saved?'selected':''}" aria-label="${saved?'Unsave':'Save'} ${esc(c.title)} ${LEVELS[level]}" aria-pressed="${saved}" title="Save">${saved?'♥':'♡'}</button></div></div><button class="card-title" data-read="${key}">${esc(c.title)}</button><p>${esc(excerpt)}</p>${state.view==='saved'&&state.savedTab==='notes'&&data.notes[key]?`<p class="saved-note-preview">“${esc(data.notes[key])}”</p>`:''}<div class="card-bottom"><span>${showSubject?esc(subjectById.get(c.subject).name)+' · ':''}<span class="level-dot"></span>${LEVELS[level]}</span>${learned?'<span class="learned-badge">✓ Read</span>':`<button class="read-link" data-read="${key}" aria-label="Read ${esc(c.title)}">Explore ↗</button>`}</div></article>`;
}
const levelDescriptions=[
 'Build a clear mental model. Start with the idea, then see it in action.',
 'Put the model to work. Examine an example and explain the reasoning.',
 'Question the model. Investigate assumptions, edge cases, and limits.'
];
function renderLibrary(){
 const subject=subjectById.get(state.subject),concepts=CONCEPTS.filter(c=>c.subject===state.subject&&(state.letter==='all'||c.letter===state.letter));
 const count=data.learned.filter(k=>k.startsWith(state.subject+'-')&&k.endsWith(':'+state.level)).length;
 const related=CONNECTIONS.find(c=>c.a.startsWith(state.subject+'-')||c.b.startsWith(state.subject+'-'))||CONNECTIONS[0];
 const sa=subjectById.get(byId.get(related.a).subject),sb=subjectById.get(byId.get(related.b).subject);
 return `<div class="intro-line"><p>A little further, every day.</p><span class="date-tag"><span class="online-dot"></span> Your whole library, offline</span></div>
 <section class="hero" aria-labelledby="hero-title"><div class="hero-copy"><h1 id="hero-title">Follow your curiosity.<br>Find your next idea.</h1><p>From the first principles to the finer details.<br>A world of knowledge, connected from A to Z.</p><button class="hero-link" data-action="${data.last?'continue':'surprise'}">${data.last?'Continue your last reading':'Take me somewhere new'} <span>↗</span></button></div><div class="hero-art" aria-hidden="true"><div class="orb"></div><div class="orb"></div><span class="art-asterisk">✳</span><span class="art-a">a</span><span class="art-chip">∑</span></div></section>
 <div class="stats-strip"><span><b>13</b> fields to explore</span><span class="dot">•</span><span><b>338</b> connected concepts</span><span class="dot">•</span><span><b>3</b> depths of understanding</span><span class="right">All here. No internet needed.</span></div>
 <section aria-labelledby="collection-title"><div class="section-heading"><div class="subject-heading"><span class="subject-emblem" style="background:${subject.color}" aria-hidden="true">${icon(subject.id)}</span><div><h2 id="collection-title">${subject.name}</h2><p>${subject.description}</p></div></div>${levelTabs(state.level)}</div>
 <div class="collection-toolbar"><span class="collection-level-description">${levelDescriptions[state.level]}</span><span class="progress-pill">${count}/26 read <span class="progress-track"><i style="width:${count/26*100}%"></i></span></span></div>
 <nav class="alphabet" aria-label="Filter concepts by letter"><button class="all-letter ${state.letter==='all'?'active':''}" data-letter="all" aria-pressed="${state.letter==='all'}">All</button>${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(l=>`<button data-letter="${l}" aria-label="Letter ${l}" class="${state.letter===l?'active':''}" aria-pressed="${state.letter===l}">${l}</button>`).join('')}</nav>
 <div class="collection-meta"><span><b>${state.letter==='all'?'The A–Z collection':'Letter '+state.letter}</b> <span> / ${concepts.length} ${concepts.length===1?'concept':'concepts'}</span></span><button class="text-button" data-action="practice-subject">Practice this subject <span>◇</span></button></div>
 <div class="entry-grid">${concepts.map(c=>card(c)).join('')}</div></section>
 <section class="connection-preview" aria-label="Discover connections"><div class="connection-preview-intro"><span class="tag blue">Connect the dots</span><h3>Ideas don’t live in silos.</h3><p>${esc(related.title)}. Discover what changes when you look through another lens.</p><button class="text-button" data-view="connections">Explore connections ↗</button></div><div class="connection-map"><button class="map-node" data-read="${related.a}:${state.level}"><span aria-hidden="true">${icon(sa.id)}</span>${sa.name}</button><span class="map-line" aria-hidden="true">⤳</span><button class="map-node" data-read="${related.b}:${state.level}"><span aria-hidden="true">${icon(sb.id)}</span>${sb.name}</button></div></section>`;
}
function renderConnections(){return `<h1 class="page-title">Connect the dots.</h1><p class="page-subtitle">The most interesting ideas often live between subjects. Explore 12 curated bridges, compare the underlying concepts, and notice where an analogy stops working.</p><div class="connection-grid">${CONNECTIONS.map((c,i)=>{const a=byId.get(c.a),b=byId.get(c.b);return `<article class="connection-card"><div class="tags"><button class="tag" data-subject="${a.subject}">${subjectById.get(a.subject).name}</button><span aria-hidden="true">×</span><button class="tag" data-subject="${b.subject}">${subjectById.get(b.subject).name}</button></div><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p><div class="connection-question">${esc(c.question)}</div><div class="button-row"><button class="button soft" data-connection="${i}">Compare this connection</button><button class="text-button" data-read="${c.a}:0">Read ${esc(a.title)} ↗</button></div></article>`;}).join('')}</div>`;}
function compareSheet(key){const [id,levelText]=key.split(':'),level=Number(levelText),c=byId.get(id);return `<article class="compare-sheet"><button class="icon-button remove" data-compare="${key}" aria-label="Remove ${esc(c.title)} from comparison">×</button><span class="tag">${subjectById.get(c.subject).name} · ${LEVELS[level]}</span><h2>${esc(c.title)}</h2><h3>Core model</h3><p>${esc(c.core)}</p><h3>In practice</h3><p>${esc(c.example)}</p><h3>Assumptions & limits</h3><p>${esc(c.depth)}</p><button class="text-button" data-read="${key}">Open full reading ↗</button></article>`;}
function renderCompare(){
 const options=SUBJECTS.map(s=>`<optgroup label="${s.name}">${CONCEPTS.filter(c=>c.subject===s.id).map(c=>`<option value="${c.id}:${state.level}">${c.letter} · ${esc(c.title)}</option>`).join('')}</optgroup>`).join('');
 const pair=CONNECTIONS.find(c=>data.compare.some(k=>k.startsWith(c.a+':'))&&data.compare.some(k=>k.startsWith(c.b+':')));
 return `<h1 class="page-title">Put ideas side by side.</h1><p class="page-subtitle">Compare models, applications, and limits across any two readings. Add ideas from the library using ◫, or choose one below. The tray holds two readings.</p><div class="compare-controls"><label for="compare-picker">Add a concept</label><select id="compare-picker" aria-label="Concept to compare"><option value="">Choose from the library…</option>${options}</select><button class="button secondary" data-action="add-comparison" ${data.compare.length===2?'disabled':''}>Add to comparison</button>${data.compare.length?'<button class="text-button" data-action="clear-comparison">Clear tray</button>':''}</div>${data.compare.length?`<div class="compare-columns">${data.compare.map(compareSheet).join('')}${data.compare.length===1?'<div class="empty-state"><div class="empty-symbol">◫</div><h2>One more perspective.</h2><p>Add another concept to see where the ideas overlap and where they differ.</p><button class="button secondary" data-view="library">Browse the library</button></div>':''}</div>`:'<div class="empty-state"><div class="empty-symbol">◫</div><h2>Good questions start with a comparison.</h2><p>Choose two concepts, or start with a curated connection between subjects.</p><button class="button" data-view="connections">Find a connection</button></div>'}${data.compare.length===2?`<section class="compare-reflection"><h3>${pair?esc(pair.title):'What carries across? What breaks down?'}</h3><p>${pair?esc(pair.text):'Compare the purpose, assumptions, and evidence behind each idea. A shared word or shape does not necessarily mean a shared mechanism.'}</p><label for="reflection">${pair?esc(pair.question):'Write one useful similarity and one important difference.'}</label><textarea id="reflection" maxlength="10000" placeholder="Your comparison, in your own words…">${esc(data.reflections[data.compare.join('|')]||'')}</textarea><small id="reflection-status">Saved automatically in this browser as you type.</small></section>`:''}`;
}
function renderPractice(){
 if(state.quiz)return renderQuiz();
 const sessions=data.sessions.slice(-5).reverse();
 return `<h1 class="page-title">Make an idea stick.</h1><p class="page-subtitle">Close the reading. Retrieve the idea. Then check your reasoning. Each round draws five different concepts from your chosen collection.</p><div class="practice-layout"><section class="practice-setup"><h2>Your next five questions.</h2><label for="quiz-subject">Subject</label><select id="quiz-subject">${SUBJECTS.map(s=>`<option value="${s.id}" ${s.id===state.subject?'selected':''}>${s.name}</option>`).join('')}</select><label for="quiz-level">Learning level</label><select id="quiz-level">${LEVELS.map((l,i)=>`<option value="${i}" ${i===state.level?'selected':''}>${l} — ${['recognize a core idea','interpret an application','identify an assumption or limit'][i]}</option>`).join('')}</select><button class="button" data-action="start-quiz">Start a practice round <span>↗</span></button><p style="margin:15px 0 0;font-size:11px;color:var(--muted)">Untimed. Answers stay on this device.</p></section><aside class="practice-aside"><span class="serif" style="font-size:44px">◇</span><h2>Recall beats rereading.</h2><p>Try to name the concept before looking at the choices. A mistake is useful feedback, not a verdict.</p><ul><li>Foundations asks you to recognize a model.</li><li>Intermediate presents an application.</li><li>Advanced asks about assumptions and limits.</li></ul><p>These are short recognition checks, not examinations or professional certification.</p></aside></div>${sessions.length?`<section style="margin-top:30px"><h2 style="font-size:28px">Recent rounds</h2>${sessions.map(s=>`<div class="result-row"><span class="tag">${s.score}/${s.total}</span><span>${subjectById.get(s.subject).name} · ${LEVELS[s.level]}</span><span style="margin-left:auto;color:var(--muted);font-size:11px">${new Date(s.date).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</span></div>`).join('')}</section>`:''}`;
}
function shuffle(items){const out=[...items];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
function startQuiz(subject,level){
 const pool=CONCEPTS.filter(c=>c.subject===subject);
 const questions=shuffle(pool).slice(0,5).map(c=>({id:c.id,choices:shuffle([c,...shuffle(pool.filter(x=>x.id!==c.id)).slice(0,3)]).map(x=>x.id),answer:null}));
 state.subject=subject;state.level=level;state.quiz={subject,level,questions,index:0,finished:false,recorded:false};
 go('practice',subject,level);
}
function renderQuiz(){
 const qz=state.quiz;
 if(qz.finished){const score=qz.questions.filter(q=>q.answer===q.id).length;return `<div class="quiz-wrap"><span class="tag blue">Round complete</span><h1 class="page-title">Keep the useful parts.</h1><div class="result-score">${score}<span style="font-size:30px;color:var(--muted)"> / 5</span></div><p class="page-subtitle">${score===5?'A clean round. Try explaining each idea without its prompt.':'Review the readings that surprised you, then return for another round.'} Your result is saved locally.</p><div class="results-list">${qz.questions.map(q=>`<div class="result-row"><span style="color:${q.answer===q.id?'#309b72':'#b75b5b'}">${q.answer===q.id?'✓':'↻'}</span><span>${esc(byId.get(q.id).title)}</span><button data-read="${q.id}:${qz.level}">Review reading ↗</button></div>`).join('')}</div><div class="button-row"><button class="button" data-action="repeat-quiz">Another round</button><button class="button secondary" data-action="quiz-setup">Choose a collection</button></div></div>`;}
 const q=qz.questions[qz.index],c=byId.get(q.id),answered=q.answer!==null;
 return `<div class="quiz-wrap"><div class="section-heading"><span class="tag">${subjectById.get(qz.subject).name} · ${LEVELS[qz.level]}</span><button class="text-button" data-action="quiz-setup">End round</button></div><div class="collection-meta"><span>Question ${qz.index+1} of 5</span><span>Take your time.</span></div><div class="quiz-progress"><div style="width:${qz.index/5*100}%"></div></div><article class="quiz-card"><span class="tag blue">${['Which concept is described?','Which concept does this application illustrate?','Which concept does this limitation belong to?'][qz.level]}</span><h2>${esc([c.core,c.example,c.depth][qz.level])}</h2><div class="quiz-answers">${q.choices.map((id,i)=>`<button class="quiz-option ${answered&&id===q.id?'correct':''} ${answered&&q.answer===id&&id!==q.id?'wrong':''}" data-answer="${id}" ${answered?'disabled':''}><span>${String.fromCharCode(65+i)}</span>${esc(byId.get(id).title)}${answered&&id===q.id?' <b style="margin-left:auto">✓</b>':''}</button>`).join('')}</div>${answered?`<div class="quiz-feedback" role="status"><strong>${q.answer===q.id?'That’s right.':'The answer is '+esc(c.title)+'.'}</strong><br>${esc(qz.level===0?c.example:c.core)}<br><button class="text-button" data-read="${q.id}:${qz.level}" style="margin-top:9px">Review the reasoning ↗</button></div><button class="button" data-action="next-question">${qz.index===4?'See your results':'Next question'} ↗</button>`:''}</article></div>`;
}
function renderSaved(){
 const keys=state.savedTab==='bookmarks'?data.bookmarks:state.savedTab==='learned'?data.learned:Object.keys(data.notes).filter(k=>data.notes[k].trim());
 return `<h1 class="page-title">A library of your own.</h1><p class="page-subtitle">Keep the ideas you want to return to. Bookmarks, notes, and reading progress stay in this browser. Export a backup from Offline & data to move them elsewhere.</p><div class="saved-toolbar"><div class="saved-tabs" role="group" aria-label="Saved content type">${[['bookmarks','Bookmarks',data.bookmarks.length],['notes','Notes',Object.keys(data.notes).filter(k=>data.notes[k].trim()).length],['learned','Read',data.learned.length]].map(([id,label,n])=>`<button data-saved-tab="${id}" class="${state.savedTab===id?'active':''}" aria-pressed="${state.savedTab===id}">${label} <small>${n}</small></button>`).join('')}</div><span class="collection-hint" style="font-size:11px;color:var(--muted)">${keys.length} ${keys.length===1?'reading':'readings'}</span></div>${keys.length?`<div class="entry-grid">${[...keys].reverse().map(key=>{const [id,l]=key.split(':');return card(byId.get(id),Number(l),true);}).join('')}</div>`:`<div class="empty-state"><div class="empty-symbol">${state.savedTab==='notes'?'¶':'♡'}</div><h2>${state.savedTab==='notes'?'Leave a thought for later.':state.savedTab==='learned'?'Every reading is a beginning.':'Keep a little curiosity.'}</h2><p>${state.savedTab==='notes'?'Open a reading and write in its notebook. Your words will appear here.':state.savedTab==='learned'?'Mark a reading as read when you finish it. Reading progress is separate for each level.':'Use the heart on any concept to save a reading at its current level.'}</p><button class="button" data-view="library">Explore the library</button></div>`}`;
}
function render(){
 renderNav();
 const renderer={library:renderLibrary,connections:renderConnections,compare:renderCompare,practice:renderPractice,saved:renderSaved}[state.view];
 $('#main').innerHTML=(storageMessage?`<div class="storage-alert">${esc(storageMessage)}</div>`:'')+renderer();
}
function route(){
 hideTooltip();
 const parts=location.hash.replace(/^#/,'').split('/');
 if(parts[0]==='read'&&byId.has(parts[1])&&['0','1','2'].includes(parts[2])){
  if(!$('#main').children.length)render();
  showReader(parts[1],Number(parts[2]));return;
 }
 const closingKey=readerKey,previous={...state},scrollBefore=window.scrollY;
 const active=document.activeElement,letterFocus=active?.dataset.letter,levelFocus=active?.dataset.collectionLevel;
 if($('#reader').open){surfaceMotion.get($('#reader'))?.cancel();$('#reader').classList.remove('closing');$('#reader').close();}readerKey=null;
 const allowed=['library','connections','compare','practice','saved'];
 state.view=allowed.includes(parts[0])?parts[0]:'library';
 if(subjectById.has(parts[1]))state.subject=parts[1];
 if(['0','1','2'].includes(parts[2]))state.level=Number(parts[2]);
 state.letter=/^[A-Z]$/.test(parts[3])?parts[3]:'all';
 render();
 const drawerWasOpen=$('.sidebar').classList.contains('open');setSidebar(false);
 if(drawerWasOpen)$('#main').focus({preventScroll:true});
 if(closingKey){($('#main').querySelector(`[data-read="${closingKey}"]`)||$('#main')).focus({preventScroll:true});window.scrollTo({top:returnScroll,behavior:'instant'});return;}
 const sameCollection=previous.view==='library'&&state.view==='library'&&previous.subject===state.subject;
 if(sameCollection){
  window.scrollTo({top:scrollBefore,behavior:'instant'});
  if(letterFocus)$(`[data-letter="${letterFocus}"]`)?.focus({preventScroll:true});
  if(levelFocus!==undefined)$(`[data-collection-level="${levelFocus}"]`)?.focus({preventScroll:true});
  move($('.entry-grid'),[{opacity:.45,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:170});
  animateTabs($('#main'),previous.level,state.level);
 }else{
  window.scrollTo({top:0,behavior:'instant'});
  move($('#main'),[{opacity:.4,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:220});
  if(previous.view==='library'&&state.view==='library')$('#collection-title')?.closest('section').scrollIntoView({block:'start',behavior:canMove()?'smooth':'instant'});
 }
}
function openReader(key){if(!validKey(key))return;if(!$('#reader').open){returnRoute=baseRoute();returnScroll=window.scrollY;}const [id,level]=key.split(':');location.hash=`read/${id}/${level}`;}
function closeReader(){dismissDialog($('#reader'),()=>{location.hash=returnRoute||baseRoute();});}
