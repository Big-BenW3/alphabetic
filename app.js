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
