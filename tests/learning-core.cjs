/* Dependency-free tests for grading, backup validation and persistence races. */
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),storage=new Map(),messages=[];
const context=vm.createContext({console,structuredClone,URL,setTimeout,clearTimeout,guardReferenceEpoch:record=>record,sessionStorage:{getItem:()=>null},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},document:{addEventListener(){}},toast:s=>messages.push(s),$:()=>null});
for(const name of ['content.js','courses/physical.js','courses/life-computing.js','courses/human-context.js','courses/english.js','learning.js'])vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),context,{filename:name});
const run=code=>vm.runInContext(code,context),json=code=>JSON.parse(JSON.stringify(run(code)));
(async()=>{
 for(const value of ['', ' ', '0x10','Infinity','NaN','2 metres','1,000'])assert.equal(run(`Number.isNaN(parseCourseNumber(${JSON.stringify(value)}))`),true,value);
 for(const [value,expected] of [['-2.5',-2.5],['.75',.75],[' 3e2 ',300],['+1',1]])assert.equal(run(`parseCourseNumber(${JSON.stringify(value)})`),expected);
 assert.equal(run(`evaluateCourseAnswer({type:'number',answer:2,tolerance:.01},'2.005').correct`),true);
 assert.equal(run(`evaluateCourseAnswer({type:'number',answer:2,tolerance:.01},'2.02').correct`),false);
 assert.equal(run(`evaluateCourseAnswer({type:'choice',answer:0,options:['a','b','c','d']},'').correct`),false);
 assert.equal(run(`evaluateCourseAnswer({type:'reflection'},'any response').correct`),null);
 assert.throws(()=>run(`validateLearningData({version:1,entries:{invalid:{}},checkpoints:{},projects:{}})`),/notebook/);
 run(`globalThis.first=courseLessons(COURSES[0])[0];globalThis.scored=first.practice.find(q=>q.type!=='reflection');globalThis.sample=emptyLearningData();sample.entries[first.id]={...lessonEntry(first.id),answers:{[scored.id]:{value:scored.type==='number'?scored.answer:scored.answer,correct:false,at:new Date().toISOString(),tries:1}}};`);
 assert.equal(run(`validateLearningData(sample).entries[first.id].answers[scored.id].correct`),true,'import recomputes grades');
 run(`globalThis.base=emptyLearningData();base.entries[first.id]={...lessonEntry(first.id),notes:'new',noteAt:'2026-12-26T12:00:00Z'};globalThis.older={...base.entries[first.id],notes:'old',noteAt:'2026-12-25T12:00:00Z'};`);
 assert.equal(run(`mergeLearningEntry(base.entries[first.id],older).notes`),'new');
 assert.equal(run(`mergeLearningEntry(base.entries[first.id],{...older,notes:'',noteAt:'2026-12-27T12:00:00Z'}).notes`),'','intentional deletion wins');
 run(`globalThis.second=courseLessons(COURSES[0])[1];globalThis.snapshot=emptyLearningData();snapshot.entries[second.id]={...lessonEntry(second.id),notes:'second tab',noteAt:'2026-12-26T13:00:00Z'};`);
 assert.equal(run(`Object.keys(mergeLearningSnapshot(base,snapshot,{entries:snapshot.entries}).entries).length`),2,'separate tabs preserve distinct lessons');
 assert.throws(()=>run(`mergeLearningSnapshot({...base,epoch:2},snapshot,{entries:snapshot.entries})`),/another tab/);
 assert.equal(run(`mergeLearningSnapshot({...base,epoch:2},snapshot,{entries:{}}).epoch`),2);
 assert.equal(run(`Object.keys(mergeLearningSnapshot(base,emptyLearningData(),{clearAll:true}).entries).length`),0);
 // An in-flight save must not restore pre-reset records into memory.
 run(`learningData=structuredClone(base);learningJournal={entries:structuredClone(base.entries),checkpoints:{},projects:{}};learningDB={};globalThis.pending=[];writeLearningDatabase=async(snapshot,dirty)=>new Promise(resolve=>pending.push(()=>resolve(mergeLearningSnapshot(globalThis.disk||emptyLearningData(),snapshot,dirty))));globalThis.disk=emptyLearningData();globalThis.oldSave=saveLearningNow();`);
 await Promise.resolve();await Promise.resolve();
 run(`globalThis.cleared=clearLearningProgress();pending.shift()();`);
 await run('oldSave');await Promise.resolve();
 assert.equal(run('Object.keys(learningData.entries).length'),0,'old acknowledgement cannot resurrect reset data');
 run('pending.shift()()');assert.equal(await run('cleared'),true);
 // Persistence errors are observable by import and temporary-session controls.
 run(`writeLearningDatabase=async()=>{throw Error('quota')};`);
 assert.equal(await run('saveLearningNow()'),false);assert.ok(messages.some(x=>x.includes('could not be saved')));
 // A save queued while temporary-session entry is awaiting its flush must not
 // later copy durable private notes into the temporary workspace.
 run(`globalThis.data={theme:'light'};globalThis.emptyData=()=>({theme:'light'});globalThis.applyTheme=()=>{};globalThis.route=()=>{};$=selector=>selector==='#info-dialog'?{open:false}:null;learningData=structuredClone(base);learningJournal={entries:structuredClone(base.entries),checkpoints:{},projects:{}};globalThis.pending=[];globalThis.disk=emptyLearningData();writeLearningDatabase=async(snapshot,dirty)=>new Promise(resolve=>pending.push(()=>{disk=mergeLearningSnapshot(disk,snapshot,dirty);resolve(disk)}));globalThis.enterTemporary=setTemporarySession(true);`);
 for(let i=0;i<5;i++)await Promise.resolve();
 assert.equal(run('pending.length'),1,'temporary entry is waiting for its durable flush');
 run('globalThis.lateSave=saveLearningNow();pending.shift()();');
 await run('enterTemporary');
 for(let i=0;i<5;i++)await Promise.resolve();
 assert.equal(run('temporaryLearning'),true);
 assert.equal(run('Object.keys(learningData.entries).length'),0,'temporary workspace begins empty');
 run('while(pending.length)pending.shift()();');await run('lateSave');
 assert.equal(run('Object.keys(learningData.entries).length'),0,'late normal-mode save cannot expose saved notes in temporary mode');
 assert.equal(run('Object.values(disk.entries)[0].notes'),'new','durable notes remain intact');
 await run('setTemporarySession(false)');
 assert.equal(run('Object.values(learningData.entries)[0].notes'),'new','leaving temporary mode restores the saved snapshot');
 run('$=()=>null;');
 const durableBefore=JSON.stringify([...storage]);run(`temporaryLearning=true;learningJournal={entries:{},checkpoints:{},projects:{}};`);
 assert.equal(await run('clearLearningProgress()'),true);assert.equal(run('learningJournal.clearAll'),undefined);
 assert.equal(await run('replaceLearningProgress(sample)'),true);assert.equal(run('learningJournal.clearAll'),undefined);assert.equal(JSON.stringify([...storage]),durableBefore,'temporary reset/import must not touch durable storage or queue a later clear');
 console.log('PASS numeric grading, self-assessment, backup validation, timestamp merges, cross-tab epochs, reset race, temporary transition race, temporary reset/import and observable storage errors');
})().catch(error=>{console.error(error);process.exit(1)});
