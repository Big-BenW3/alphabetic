'use strict';
const $ = (selector,root=document)=>root.querySelector(selector);
const $$ = (selector,root=document)=>[...root.querySelectorAll(selector)];
const esc = value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const byId = new Map(CONCEPTS.map(c=>[c.id,c]));
const subjectById = new Map(SUBJECTS.map(s=>[s.id,s]));
const keyOf = (id,level)=>`${id}:${level}`;
const validKey = key=>typeof key==='string'&&/^[a-z]+-[A-Z]:[012]$/.test(key)&&byId.has(key.split(':')[0]);
const emptyData = ()=>({version:1,epoch:0,theme:'light',bookmarks:[],learned:[],notes:{},compare:[],reflections:{},sessions:[],last:null});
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
 out.epoch=Number.isSafeInteger(input.epoch)&&input.epoch>=0?input.epoch:0;
 if(input.courseProgress!==undefined)out.courseProgress=validateLearningData(input.courseProgress);
 return out;
}
let data=emptyData();
let storageMessage='';
try{if(!temporaryLearning){const raw=localStorage.getItem('alphabetic.v1');data=guardReferenceEpoch(raw?validateData(JSON.parse(raw)):emptyData());localStorage.setItem('alphabetic.probe','1');localStorage.removeItem('alphabetic.probe');}}
catch(error){storageAvailable=false;storageMessage='Browser storage is unavailable or the saved data could not be read. Changes will last for this session; export a backup to keep them.';}
const state={view:'library',subject:'math',level:0,letter:'all',savedTab:'bookmarks',quiz:null};
function referenceEpochMarker(){const n=Number(localStorage.getItem('alphabetic.reference.epoch')||0);return Number.isSafeInteger(n)&&n>=0?n:0;}
function guardReferenceEpoch(record){const epoch=referenceEpochMarker();return(record.epoch||0)<epoch?{...emptyData(),epoch}:record;}
function replaceReferenceData(replacement){
 if(temporaryLearning){data=replacement;updateCounts();return true;}
 try{const raw=localStorage.getItem('alphabetic.v1'),stored=raw?JSON.parse(raw):null,epoch=Math.max(referenceEpochMarker(),data.epoch||0,Number.isSafeInteger(stored?.epoch)?stored.epoch:0)+1;data=replacement;data.epoch=epoch;localStorage.setItem('alphabetic.reference.epoch',String(epoch));storageMessage='';return persist();}
 catch{data=replacement;storageAvailable=false;storageMessage='Reference data could not be replaced in browser storage. Export before closing.';toast(storageMessage);updateCounts();return false;}
}
function persist(){
 if(temporaryLearning){updateCounts();return true;}
 let saved=false;
 try{const raw=localStorage.getItem('alphabetic.v1'),stored=raw?JSON.parse(raw):null;if(Math.max(referenceEpochMarker(),stored?.epoch||0)>(data.epoch||0)){storageAvailable=false;const message='Reference learning was replaced in another tab. Export this tab’s work before reloading.';if(storageMessage!==message)toast(message);storageMessage=message;}else{localStorage.setItem('alphabetic.v1',JSON.stringify(data));storageAvailable=true;storageMessage='';saved=true;}}
 catch(error){storageAvailable=false;toast('Storage is full or blocked. Export a backup to keep this session.');}
 updateCounts();return saved;
}
function toast(message){const el=$('#toast');el.innerHTML=icon(message.startsWith('Import failed')?'info':'check')+'<span>'+esc(message)+'</span>';el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),3200);}
function applyTheme(){document.body.dataset.themeSwitching='';document.body.classList.toggle('dark',data.theme==='dark');$('#theme-button').innerHTML=icon(data.theme==='dark'?'sun':'moon');$('#theme-button').setAttribute('aria-label',data.theme==='dark'?'Switch to light mode':'Switch to dark mode');$('meta[name="theme-color"]').content=data.theme==='dark'?'#131e31':'#365bea';document.dispatchEvent(new CustomEvent('alphabetic-theme'));requestAnimationFrame(()=>requestAnimationFrame(()=>delete document.body.dataset.themeSwitching));}
function updateCounts(){
 if($('#saved-count'))$('#saved-count').textContent=data.bookmarks.length;
 if($('#compare-count'))$('#compare-count').textContent=data.compare.length;
 if($('#review-count'))$('#review-count').textContent=reviewDue().length;
 const dock=$('#comparison-dock');if(dock){
  dock.hidden=!data.compare.length||state.view==='compare';
  const signature=data.compare.join('|')+state.view;
  if(!dock.hidden&&dock.dataset.signature!==signature){dock.dataset.signature=signature;dock.innerHTML=`<span class="dock-symbol">${icon('compare')}</span><span class="dock-copy"><strong>${data.compare.length===2?'Two ideas. A new perspective.':'One idea in your comparison tray.'}</strong><small>${data.compare.map(k=>esc(byId.get(k.split(':')[0]).title)).join(' + ')}</small></span><button class="button" data-view="compare">Compare ${icon('arrow-right')}</button>`;}
 }
}
function baseRoute(){return learningViews.has(state.view)?state.learningRoute||'home':`${state.view}/${state.subject}/${state.level}/${state.letter}`;}
function go(view,subject=state.subject,level=state.level,letter='all'){
 const hash=learningViews.has(view)?`#${view}`:`#${view}/${subject}/${level}/${letter}`;
 if(location.hash===hash)route();else location.hash=hash;
}
function levelTabs(level,kind='collection'){
 return `<div class="level-tabs" style="--level:${level}" role="group" aria-label="Learning level"><span class="level-indicator" aria-hidden="true"></span>${LEVELS.map((name,i)=>`<button data-${kind}-level="${i}" class="${i===level?'active':''}" aria-pressed="${i===level}">${name}</button>`).join('')}</div>`;
}
function renderNav(){
 $('#subjects').innerHTML=SUBJECTS.map(s=>`<button data-subject="${s.id}" class="${s.id===state.subject&&state.view==='library'?'active':''}" ${s.id===state.subject&&state.view==='library'?'aria-current="page"':''}><span class="subject-symbol" aria-hidden="true">${icon(s.id)}</span>${s.name}</button>`).join('');
 const navView=({course:'courses',lesson:'courses',checkpoint:'courses',project:'courses',saved:'notebook',compare:'knowledge-map',connections:'knowledge-map',practice:'review'})[state.view]||state.view;
 $$('[data-view]').forEach(button=>{button.classList.toggle('active',button.dataset.view===navView);if(button.dataset.view===navView)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');});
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
 disposeLearningCharts();
 renderNav();
 if(learningViews.has(state.view)){renderLearningBackground();return;}
 document.title=({library:'Explore A–Z',connections:'Introductory connections',compare:'Compare ideas',practice:'Quick recognition practice',saved:'Saved readings'}[state.view]||'Your library')+' — Alphabetic';
 const renderer={library:renderLibrary,connections:renderConnections,compare:renderCompare,practice:renderPractice,saved:renderSaved}[state.view];
 $('#main').innerHTML=(storageMessage?`<div class="storage-alert">${esc(storageMessage)}</div>`:'')+renderer();
}
function route(){
 hideTooltip();
 const parts=location.hash.replace(/^#/,'').split('/');
 if(!parts[0]){parts[0]='home';}
 if(handleLearningRoute(parts))return;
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
const prompts={
 math:['Identify the quantities and any units. Reproduce the example without looking, then check your result.','Which assumptions make the calculation valid? Change one value and work through the example again.','Explain the limitation in your own words. Construct a case where ignoring it would give the wrong conclusion.'],
 physics:['Identify the system and the quantities being described. Separate a definition from a prediction.','List the idealizations in the example. Predict what changes if one input doubles, stating what stays fixed.','Describe the regime in which this model works. Which neglected effect would matter first outside that regime?'],
 chemistry:['Name the particles, interactions, or quantities involved. Explain the idea without treating the model as a literal picture.','Track matter, charge, and energy through the example where relevant. Which conditions must be specified?','Separate a qualitative rule from a quantitative model. Explain why the stated qualification changes a prediction.'],
 biology:['Identify the level of organization: molecule, cell, organism, population, or ecosystem. Explain the core process.','Describe a possible observation that would support this explanation. What alternative process could produce a similar observation?','Explain how context, variation, or scale limits this model. Avoid treating an organism as if it anticipated an evolutionary goal.'],
 medicine:['Identify what is being measured or inferred. Separate a population statement from an individual prediction.','State the population, comparison, outcome, and time frame needed to interpret the example. Note what remains unknown.','List the major uncertainties and possible harms of overinterpreting the result. What further evidence would improve confidence?'],
 engineering:['Define the intended function and the boundary of the system. Name the input, output, or constraint that matters.','Explain which assumptions support this application. Identify a measurement that could test the predicted behavior.','Imagine a failure outside the assumed operating conditions. What evidence would be needed before trusting the design in use?'],
 computing:['State the input, expected output, and required preconditions. Explain the concept without relying only on its name.','Trace a small concrete example step by step. Include an empty, missing, or boundary case if it applies.','Separate the interface guarantee from an implementation assumption. Give a counterexample that exposes the limitation.'],
 arts:['Describe a visible, audible, or material relationship without immediately judging whether it is good or bad.','Choose a real or imagined work and explain how this device changes the viewer’s experience.','Consider a different cultural setting, medium, or audience. Which interpretation might change, and what evidence supports your reading?'],
 humanities:['State the main distinction and identify the kind of evidence relevant to it. Separate description from judgment.','Develop a claim using a specific example. Identify whose perspective and experience your example represents.','Offer a serious alternative interpretation. Explain what evidence could help distinguish the two accounts and what the record may omit.'],
 law:['Identify the legal concept without assuming a rule is universal. Ask which legal system and institution are involved.','Separate the relevant facts, the possible rule, and its application. State which jurisdiction-specific information is missing.','Identify an exception, competing authority, or procedural condition that could change the analysis. Check current primary authority before any real-world reliance.'],
 languages:['Describe the pattern and distinguish language use from a judgment about prestige or correctness.','Construct a fresh example and explain how context or structure changes its interpretation.','Compare how another variety or language might encode the same meaning. Distinguish a theoretical model from the data it aims to explain.'],
 business:['Define the unit, time period, and decision being considered. Distinguish a measure from a business objective.','Recreate the example with explicit assumptions. Identify an omitted cost, stakeholder, or constraint.','Change a key assumption and assess whether the conclusion survives. Distinguish a forecast, a causal claim, and a value judgment.'],
 practical:['Describe one low-risk situation where this principle would be useful. Name the outcome you want.','Make a small plan with needed materials, timing, and a way to check whether it worked.','Identify conditions where this general approach would fail or require qualified help. Adjust the plan to your actual circumstances.']
};
function showReader(id,level){
 const previousKey=readerKey,c=byId.get(id),subject=subjectById.get(c.subject),key=keyOf(id,level);readerKey=key;
 data.last=key;persist();
 const learned=data.learned.includes(key),saved=data.bookmarks.includes(key),compared=data.compare.includes(key);
 const related=CONNECTIONS.filter(x=>x.a===id||x.b===id);
 const sections=level===0?[["The idea",c.core],["See it in action",c.example]]:level===1?[["A working example",c.example],["Why it works",c.core],["Before you generalize",c.depth]]:[["The deeper question",c.depth],["Ground the discussion",c.core],["Test it against an example",c.example]];
 const dialog=$('#reader');const focusId=dialog.contains(document.activeElement)?document.activeElement.id:null;
 dialog.innerHTML=`<div class="reader-toolbar"><div class="reader-place"><span>${subject.name}</span><span>/</span><span>${c.letter}</span><span class="tag">${LEVELS[level]}</span></div><div class="reader-actions"><button id="reader-compare" class="button ${compared?'soft':'secondary'}" data-compare="${key}" aria-pressed="${compared}">◫ ${compared?'In tray':'Compare'}</button><button id="reader-save" class="button ${saved?'soft':'secondary'}" data-save="${key}" aria-pressed="${saved}">${saved?'♥ Saved':'♡ Save'}</button><button class="icon-button" data-action="close-reader" aria-label="Close reading">×</button></div></div><div class="reader-content"><div class="reader-kicker"><span class="reader-letter" aria-hidden="true">${c.letter}</span><span class="tag blue">${LEVELS[level]} reading</span></div><h1 id="reader-title">${esc(c.title)}</h1>${levelTabs(level,'reader')}${c.subject==='medicine'?'<aside class="notice">For learning, not diagnosis or treatment. Clinical choices require qualified care and current evidence. Examples with numbers are hypothetical unless stated otherwise.</aside>':''}${c.subject==='law'?'<aside class="notice">Comparative legal education with common-law examples. Rules depend on jurisdiction, facts, and date. This is not legal advice; check applicable current primary authority.</aside>':''}${sections.map(([title,text])=>`<section class="lesson-section"><h2>${title}</h2><p>${esc(text)}</p></section>`).join('')}<div class="lesson-callout"><strong>Your turn · ${['Explain','Apply','Evaluate'][level]}</strong><p>${esc(prompts[c.subject][level])}</p></div><label class="note-label" for="reading-note">Your notebook <span id="note-status">${data.notes[key]?'Saved locally':'Private to this browser'}</span></label><textarea id="reading-note" maxlength="10000" placeholder="Explain it in your words. Capture an example. Leave yourself a question…">${esc(data.notes[key]||'')}</textarea><div class="reader-related"><h3>${related.length?'Follow the connection':'Keep exploring'}</h3>${related.length?related.map(link=>{const other=byId.get(link.a===id?link.b:link.a);return `<button data-read="${other.id}:${level}">${subjectById.get(other.subject).name} / ${esc(other.title)} <span style="float:right">↗</span><small style="display:block;color:var(--muted);margin-top:4px">${esc(link.title)}</small></button>`;}).join(''):`<button data-read="${c.subject}-${String.fromCharCode(c.letter.charCodeAt(0)===90?65:c.letter.charCodeAt(0)+1)}:${level}">Next in ${subject.name} ↗</button>`}</div></div><div class="reader-footer"><button id="reader-learned" class="button ${learned?'soft':''}" data-learned="${key}" aria-pressed="${learned}">${learned?'✓ Marked as read':'Mark as read'}</button><div class="button-row"><button class="button secondary" data-reader-prev="${key}" ${c.letter==='A'?'disabled':''}>← Previous</button><button class="button secondary" data-reader-next="${key}" ${c.letter==='Z'?'disabled':''}>Next letter →</button></div></div>`;
 addCourseBacklinks(id,dialog);
 if(!dialog.open)presentDialog(dialog);
 else if(previousKey&&previousKey!==key){
  const oldLevel=Number(previousKey.split(':')[1]),sameConcept=previousKey.split(':')[0]===id;
  move($('.reader-content',dialog),[{opacity:.45,transform:`translateX(${sameConcept?0:10}px)`},{opacity:1,transform:'translateX(0)'}],{duration:190});
  if(sameConcept)animateTabs(dialog,oldLevel,level);else dialog.scrollTop=0;
 }
 if(focusId&&$('#'+focusId,dialog))$('#'+focusId,dialog).focus();
}
function refreshSavedState(){
 const top=window.scrollY;render();window.scrollTo({top,behavior:'instant'});
 if(readerKey){const [id,l]=readerKey.split(':');const scroll=$('#reader').scrollTop;showReader(id,Number(l));$('#reader').scrollTop=scroll;}
}
function toggleList(name,key){const index=data[name].indexOf(key);if(index>=0)data[name].splice(index,1);else data[name].push(key);persist();refreshSavedState();return index<0;}
function toggleCompare(key){
 const index=data.compare.indexOf(key);
 if(index>=0)data.compare.splice(index,1);
 else if(data.compare.length===2){toast('The tray holds two readings. Remove one in Compare first.');return;}
 else data.compare.push(key);
 persist();refreshSavedState();toast(index>=0?'Removed from comparison':`Added to comparison (${data.compare.length}/2)`);
}
function showInfo(mode='data'){
 const dialog=$('#info-dialog');
 const content=mode==='about'?`<p>Alphabetic is an independent, offline-first study companion. It contains <strong>338 original concise concept notes</strong> across 13 subjects, each with Foundations, Intermediate, and Advanced readings. That makes 1,014 level-specific readings, not 1,014 different topics.</p><p>Foundations establishes a model. Intermediate applies it. Advanced examines its assumptions and limits. The collections are introductions and prompts for further study, not complete textbooks, accredited courses, or professional training.</p><h3>Editorial scope</h3><p>Medical material explains evidence and clinical concepts without diagnosing or prescribing. Legal content is comparative and often uses common-law examples; rules vary by jurisdiction and date. Practical lessons identify where local guidance or qualified help is necessary.</p><p>Lessons were written for this app with AI assistance and have not undergone external expert review. No external sources, models, accounts, paid APIs, fonts, or analytics are needed to use the library.</p><h3>Reference checks</h3><p>These background references were consulted for medical evidence framing and legal jurisdiction. They are optional online resources, not bundled books or a claim of source-by-source verification of every lesson.</p><ul>${REFERENCES.map(r=>`<li><a href="${r.url}" target="_blank" rel="noopener noreferrer">${r.name}</a><br><small>${r.note}</small></li>`).join('')}</ul><h3>How to study</h3><p>Browse a subject and level, choose any letter, then explain the idea in your notebook. Mark a reading as read, compare it with another field, and return for a short recognition quiz.</p>`:
 `<p>Your learning data stays in this browser. There is no account or cloud sync. Browser cleanup, private browsing, a different browser, or a different local address can make saved data unavailable.</p><div class="data-stat"><div><b>${data.bookmarks.length}</b>bookmarks</div><div><b>${data.learned.length}</b>readings marked read</div><div><b>${Object.values(data.notes).filter(n=>n.trim()).length}</b>notebook entries</div></div><h3>Offline status</h3><p id="cache-status">${location.protocol==='file:'?'You opened the fully bundled file edition. All learning features work without a server or internet. Browser file-storage behavior varies, so export backups regularly.':cacheReady?'The app shell and all content are cached for offline use at this address. Keep this browser’s site data to retain the offline copy.':'All content is bundled locally. Offline caching is being checked; keep the local preview running until it is ready.'}</p><p>Storage: <strong>${storageAvailable?'available in this browser':'unavailable or full — export before closing'}</strong>. Notes save as you type. Quiz history stores the most recent 100 completed rounds.</p><h3>Keep a portable backup</h3><p>Export includes bookmarks, progress, notes, comparison reflections, and completed practice scores. Import validates the file and shows its contents before you choose to replace current data.</p><div class="button-row"><button class="button" data-action="export-data">Export backup</button><button class="button secondary" data-action="import-data">Import backup</button></div><h3>Start fresh</h3><p>Clearing progress removes your local bookmarks, notes, reflections, and practice history. The library itself stays available.</p><button class="button danger" data-action="request-reset">Clear learning data…</button>`;
 dialog.innerHTML=`<div class="dialog-heading"><h2 id="info-title">${mode==='about'?'A note about this library.':'Offline & your data.'}</h2><button class="icon-button" data-close="info-dialog" aria-label="Close information">×</button></div>${content}`;
 extendLearningInfo(dialog,mode);
 if(!dialog.open)presentDialog(dialog);
}
function exportData(){
 if(!learningReady){toast('Course progress is still restoring. Please try again in a moment.');return;}
 const blob=new Blob([JSON.stringify({...data,courseProgress:learningData},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='alphabetic-backup-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);toast('Backup exported. Keep the file somewhere safe.');
}
function renderSearch(){
 const query=$('#global-search').value.trim().toLowerCase();
 if(!query){$('#search-results').innerHTML='<div class="search-hint">Search course lessons and all 338 A–Z concepts. Try “feedback”, “risk”, “color”, or “equilibrium”. All search happens on this device.</div>';return;}
 const words=query.split(/\s+/),concepts=CONCEPTS.filter(c=>words.every(w=>[c.title,c.core,c.example,c.depth,subjectById.get(c.subject).name].join(' ').toLowerCase().includes(w))).sort((a,b)=>Number(b.title.toLowerCase().includes(query))-Number(a.title.toLowerCase().includes(query))),lessons=courseSearchResults(query);
 $('#search-results').innerHTML=`<div class="search-count">${lessons.length} course lessons · ${concepts.length} reference concepts${lessons.length>15||concepts.length>20?' · refine your search for more specific results':''}</div>${lessons.length?'<div class="search-group-label">Course lessons</div>':''}${lessons.slice(0,15).map(({course,lesson})=>`<a class="search-result" data-search-lesson="${lesson.id}" href="#lesson/${lesson.id}"><span class="letter-tile">${icon(course.subject)}</span><div><strong>${esc(lesson.title)}</strong><small>${esc(course.title)} / ${LEVELS[course.level]}</small><p class="excerpt">${esc(lesson.objective)}</p></div><span>${icon('arrow-up-right')}</span></a>`).join('')}${concepts.length?'<div class="search-group-label">Explore A–Z</div>':''}${concepts.slice(0,20).map(c=>`<button class="search-result" data-search-read="${c.id}:${state.level}"><span class="letter-tile">${c.letter}</span><div><strong>${esc(c.title)}</strong><small>${subjectById.get(c.subject).name} / ${c.letter}</small><p class="excerpt">${esc(c.core)}</p></div><span>${icon('arrow-up-right')}</span></button>`).join('')}${!lessons.length&&!concepts.length?'<div class="search-hint">No lessons or concepts match. Try a shorter phrase or a related idea.</div>':''}`;
}
function openSearch(){renderSearch();presentDialog($('#search-dialog'));$('#global-search').focus();}
document.addEventListener('click',async event=>{
 const button=event.target.closest('button,a');if(!button)return;
 const d=button.dataset;
 if(d.close){dismissDialog($('#'+d.close));return;}
 if(d.view){go(d.view);return;}
 if(d.subject){if(learningViews.has(state.view)){catalogFilter.subject=d.subject;catalogFilter.level='all';catalogFilter.query='';catalogFilter.concept=null;go('courses');}else go('library',d.subject,state.level);return;}
 if(d.collectionLevel!==undefined){go('library',state.subject,Number(d.collectionLevel),state.letter);return;}
 if(d.letter){go('library',state.subject,state.level,d.letter);return;}
 if(d.readerLevel!==undefined&&readerKey){const id=readerKey.split(':')[0];openReader(keyOf(id,Number(d.readerLevel)));return;}
 if(d.read){openReader(d.read);return;}
 if(d.searchRead){$('#search-dialog').close();openReader(d.searchRead);return;}
 if(d.save){const added=toggleList('bookmarks',d.save);toast(added?'Reading saved to your library':'Bookmark removed');return;}
 if(d.learned){const added=toggleList('learned',d.learned);toast(added?'Reading marked as read':'Reading progress removed');return;}
 if(d.compare){toggleCompare(d.compare);return;}
 if(d.connection!==undefined){const c=CONNECTIONS[Number(d.connection)];data.compare=[keyOf(c.a,state.level),keyOf(c.b,state.level)];persist();go('compare');return;}
 if(d.savedTab){state.savedTab=d.savedTab;render();return;}
 if(d.readerPrev||d.readerNext){const key=d.readerPrev||d.readerNext,[id,l]=key.split(':'),c=byId.get(id),letter=String.fromCharCode(c.letter.charCodeAt(0)+(d.readerPrev?-1:1));openReader(keyOf(c.subject+'-'+letter,Number(l)));$('#reader').scrollTop=0;return;}
 if(d.answer&&state.quiz){const q=state.quiz.questions[state.quiz.index];if(q.answer===null){q.answer=d.answer;render();$('.quiz-feedback')?.scrollIntoView({block:'nearest',behavior:'instant'});$('[data-action="next-question"]')?.focus({preventScroll:true});}return;}
 switch(d.action){
  case 'close-reader':closeReader();break;
  case 'continue':if(data.last)openReader(data.last);break;
  case 'surprise':openReader(keyOf(CONCEPTS[Math.floor(Math.random()*CONCEPTS.length)].id,state.level));break;
  case 'practice-subject':state.quiz=null;go('practice');break;
  case 'add-comparison':{const value=$('#compare-picker').value;if(!value)toast('Choose a concept first.');else if(data.compare.includes(value))toast('That reading is already in the tray.');else toggleCompare(value);break;}
  case 'clear-comparison':data.compare=[];persist();render();break;
  case 'start-quiz':startQuiz($('#quiz-subject').value,Number($('#quiz-level').value));break;
  case 'quiz-setup':state.quiz=null;render();break;
  case 'repeat-quiz':startQuiz(state.quiz.subject,state.quiz.level);break;
  case 'next-question':{
   const quiz=state.quiz;if(!quiz||quiz.questions[quiz.index].answer===null)break;
   if(quiz.index<4)quiz.index++;else{quiz.finished=true;if(!quiz.recorded){data.sessions.push({subject:quiz.subject,level:quiz.level,score:quiz.questions.filter(q=>q.answer===q.id).length,total:5,date:new Date().toISOString()});data.sessions=data.sessions.slice(-100);quiz.recorded=true;persist();}}
   render();move($('.quiz-card')||$('.quiz-wrap'),[{opacity:.3,transform:'translateX(12px)'},{opacity:1,transform:'translateX(0)'}],{duration:210});$('#main').focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});break;
  }
  case 'export-data':exportData();break;
  case 'import-data':$('#import-file').click();break;
  case 'request-reset':$('#info-dialog').innerHTML=`<div class="dialog-heading"><h2 id="info-title">Clear your learning data?</h2><button class="icon-button" data-close="info-dialog" aria-label="Cancel">×</button></div><p>This removes all bookmarks, reading progress, notes, reflections, and completed practice results from this browser. Export a backup first if you want to keep them.</p><div class="button-row"><button class="button secondary" data-action="export-data">Export first</button><button class="button danger" data-action="confirm-reset">Clear learning data</button><button class="text-button" data-action="cancel-data">Cancel</button></div>`;break;
  case 'confirm-reset':{button.disabled=true;const theme=data.theme,referenceSaved=replaceReferenceData({...emptyData(),theme}),saved=await clearLearningProgress();state.quiz=null;go('home');showInfo();toast(saved&&referenceSaved?'Learning data cleared.':'Cleared in this tab. Browser storage failed; some saved data may remain.');break;}
  case 'cancel-data':showInfo();break;
 }
});
document.addEventListener('input',event=>{
 if(event.target.id==='reading-note'&&readerKey){if(event.target.value)data.notes[readerKey]=event.target.value;else delete data.notes[readerKey];persist();$('#note-status').textContent=storageAvailable?'Saved locally':'Session only — export to keep';}
 if(event.target.id==='reflection'){const key=data.compare.join('|');if(event.target.value)data.reflections[key]=event.target.value;else delete data.reflections[key];persist();$('#reflection-status').textContent=storageAvailable?'Saved locally.':'Session only — export to keep.';}
});
let searchTimer;$('#global-search').addEventListener('input',()=>{clearTimeout(searchTimer);searchTimer=setTimeout(renderSearch,100);});
$('#global-search').addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();$('#search-dialog').close();}});
$('#search-button').addEventListener('click',openSearch);
$('#theme-button').addEventListener('click',()=>{data.theme=data.theme==='dark'?'light':'dark';applyTheme();persist();});
function setSidebar(open){const sidebar=$('.sidebar');sidebar.classList.toggle('open',open);sidebar.inert=innerWidth<=650&&!open;$('#menu-button').setAttribute('aria-expanded',String(open));if(open)$('.sidebar .primary-nav .active')?.focus({preventScroll:true});}
$('#menu-button').addEventListener('click',()=>setSidebar(!$('.sidebar').classList.contains('open')));
document.addEventListener('click',event=>{if(window.innerWidth<=650&&!event.target.closest('.sidebar')&&!event.target.closest('#menu-button'))setSidebar(false);});
$('#about-button').addEventListener('click',()=>showInfo('about'));
$('#settings-button').addEventListener('click',()=>showInfo());
$('#offline-button').addEventListener('click',()=>showInfo());
$('#reader').addEventListener('cancel',event=>{event.preventDefault();closeReader();});
for(const dialog of $$('dialog'))dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom){if(dialog.id==='reader')closeReader();else dismissDialog(dialog);}});
document.addEventListener('keydown',event=>{
 if(event.key==='/'&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&!event.target.closest('input,textarea,select')&&!$$('dialog[open]').length){event.preventDefault();openSearch();}
 if(event.key==='Escape'&&$('.sidebar.open')){setSidebar(false);$('#menu-button').focus({preventScroll:true});}
 if(event.key==='Tab'&&window.innerWidth<=650&&$('.sidebar.open')&&!$$('dialog[open]').length){const controls=$$('a[href],button:not(:disabled)',$('.sidebar')),first=controls[0],last=controls.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}
});
let pendingImport=null;
$('#import-file').addEventListener('change',async event=>{
 const file=event.target.files[0];event.target.value='';if(!file)return;
 try{
  if(file.size>20*1024*1024)throw Error('This file is too large. Choose an Alphabetic JSON backup under 20 MB.');
  pendingImport=validateData(JSON.parse(await file.text()));
  $('#info-dialog').innerHTML=`<div class="dialog-heading"><h2 id="info-title">Review your backup.</h2><button class="icon-button" data-close="info-dialog" aria-label="Cancel import">×</button></div><p><strong>${esc(file.name)}</strong> contains ${pendingImport.bookmarks.length} bookmarks, ${pendingImport.learned.length} readings marked read, ${Object.keys(pendingImport.notes).length} notes, and ${pendingImport.sessions.length} practice results.</p><p>${pendingImport.courseProgress?'The backup also includes '+Object.keys(pendingImport.courseProgress.entries).length+' course lesson records and '+Object.keys(pendingImport.courseProgress.projects).length+' project drafts. Import replaces both the reference and included course data.':'This reference-only backup replaces A–Z data and leaves course work unchanged.'} Export the current data first if you need both copies.</p><div class="button-row"><button class="button" id="confirm-import">Replace with this backup</button><button class="button secondary" data-action="export-data">Export current data</button><button class="text-button" data-action="cancel-data">Cancel</button></div>`;
  if(!$('#info-dialog').open)presentDialog($('#info-dialog'));
  $('#confirm-import').addEventListener('click',async event=>{event.currentTarget.disabled=true;const imported=pendingImport;let saved=true;if(imported.courseProgress){const progress=imported.courseProgress;delete imported.courseProgress;saved=await replaceLearningProgress(progress);}saved=replaceReferenceData(imported)&&saved;pendingImport=null;state.quiz=null;applyTheme();render();showInfo();toast(saved?'Backup imported.':'Backup loaded in this tab, but storage failed. Export before closing.');});
 }catch(error){toast('Import failed: '+(error instanceof SyntaxError?'The file is not valid JSON.':error.message));}
});
document.addEventListener('pointerdown',()=>{inputMethod='pointer';},true);
document.addEventListener('keydown',()=>{inputMethod='keyboard';},true);
const scrim=document.createElement('div');scrim.className='mobile-scrim';scrim.setAttribute('aria-hidden','true');document.body.append(scrim);
scrim.addEventListener('click',()=>{setSidebar(false);$('#menu-button').focus({preventScroll:true});});
let tooltipAnchor=null,tooltipTimer;
function hideTooltip(){clearTimeout(tooltipTimer);const tip=$('#tooltip');if(tip)tip.hidden=true;tooltipAnchor?.removeAttribute('aria-describedby');tooltipAnchor=null;}
function showTooltip(control){
 if(!control.isConnected||control.disabled)return;
 const tip=$('#tooltip'),text=control.dataset.tooltip||control.getAttribute('aria-label');if(!text)return;
 tooltipAnchor=control;tip.textContent=text;tip.hidden=false;control.setAttribute('aria-describedby','tooltip');
 const rect=control.getBoundingClientRect(),box=tip.getBoundingClientRect();
 tip.style.left=Math.max(10,Math.min(innerWidth-box.width-10,rect.left+rect.width/2-box.width/2))+'px';
 tip.style.top=(rect.bottom+box.height+12<innerHeight?rect.bottom+9:rect.top-box.height-9)+'px';
}
document.addEventListener('pointerover',event=>{if(event.pointerType==='touch')return;const control=event.target.closest('.icon-button,[data-tooltip],.card-tools button');if(!control||control===tooltipAnchor)return;hideTooltip();tooltipTimer=setTimeout(()=>showTooltip(control),400);});
document.addEventListener('pointerout',event=>{const control=event.target.closest('.icon-button,[data-tooltip],.card-tools button');if(control&&!control.contains(event.relatedTarget))hideTooltip();});
document.addEventListener('focusin',event=>{const control=event.target.closest('.icon-button,[data-tooltip],.card-tools button');if(control&&inputMethod==='keyboard'){hideTooltip();showTooltip(control);}});
document.addEventListener('focusout',hideTooltip);
window.addEventListener('scroll',hideTooltip,{passive:true,capture:true});
window.addEventListener('resize',()=>{hideTooltip();setSidebar(false);});
decorateUI();
const iconObserver=new MutationObserver(records=>{for(const record of records)for(const node of record.addedNodes){if(node instanceof HTMLElement)decorateUI(node);else if(node.nodeType===Node.TEXT_NODE&&node.parentElement){GLYPH_RE.lastIndex=0;if(GLYPH_RE.test(node.textContent))decorateUI(node.parentElement);}}});
iconObserver.observe(document.body,{childList:true,subtree:true});
window.addEventListener('hashchange',route);
setSidebar(false);applyTheme();route();
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol)){
 navigator.serviceWorker.register(ALPHABETIC_OFFLINE.worker).then(async registration=>{
  const worker=registration.installing||registration.waiting||registration.active;
  if(!worker)throw Error('No offline worker.');
  if(worker.state!=='activated')await new Promise((resolve,reject)=>{const changed=()=>{if(worker.state==='activated'){worker.removeEventListener('statechange',changed);resolve();}else if(worker.state==='redundant'){worker.removeEventListener('statechange',changed);reject(Error('Offline installation did not finish.'));}};worker.addEventListener('statechange',changed);changed();});
  const cache=await caches.open(ALPHABETIC_OFFLINE.cache),files=await Promise.all(ALPHABETIC_OFFLINE.files.map(file=>cache.match(new URL(file,location.href).href)));
  cacheReady=files.every(Boolean);if(!cacheReady)throw Error('Offline assets are incomplete.');
  if($('#cache-status'))$('#cache-status').textContent='The app shell and all content are cached for offline use at this address. Keep this browser’s site data to retain the offline copy.';
 }).catch(()=>{cacheReady=false;if($('#cache-status'))$('#cache-status').textContent='Offline browser caching is unavailable or incomplete. Use the downloaded file edition or keep the local preview server available.';});
}
