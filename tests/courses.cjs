const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),context=vm.createContext({console});
vm.runInContext(fs.readFileSync(path.join(root,'content.js'),'utf8'),context);
for(const file of ['physical.js','life-computing.js','human-context.js','english.js'])vm.runInContext(fs.readFileSync(path.join(root,'courses',file),'utf8'),context,{filename:file});
const courses=vm.runInContext('ALPHABETIC_COURSES',context),concepts=vm.runInContext('CONCEPTS',context),subjects=vm.runInContext('SUBJECTS',context),ids=new Set(),lessonIds=new Set(),questionIds=new Set(),courseIds=new Set(courses.map(c=>c.id)),conceptIds=new Set(concepts.map(c=>c.id));
const issues=[],warnings=[],texts=new Map();let lessons=0,questions=0,words=0,minimum=Infinity;const visuals={},subjectCounts={};
const check=(ok,message)=>{if(!ok)issues.push(message);};const wordCount=text=>String(text||'').trim().split(/\s+/).filter(Boolean).length;
function question(q,owner){
 questions++;check(q&&typeof q==='object',owner+' missing question');if(!q)return;
 check(!questionIds.has(q.id),q.id+' duplicate question');questionIds.add(q.id);
 check(['choice','number','reflection'].includes(q.type),q.id+' unknown type');check(wordCount(q.prompt)>=5,q.id+' insufficient prompt');check(Array.isArray(q.hints)&&q.hints.length>=2,q.id+' missing hints');check(wordCount(q.explanation)>=8,q.id+' missing explanatory feedback');
 if(q.type==='choice'){check(Array.isArray(q.options)&&q.options.length===4,q.id+' needs four options');check(new Set((q.options||[]).map(x=>String(x).trim().toLowerCase())).size===4,q.id+' duplicate choice options');check(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4,q.id+' invalid answer index');}
 if(q.type==='number'){check(Number.isFinite(q.answer),q.id+' invalid numerical answer');check(Number.isFinite(q.tolerance)&&q.tolerance>=0,q.id+' invalid tolerance');}
 if(q.type==='reflection'){check(wordCount(q.modelAnswer)>=10,q.id+' missing model response');check(Array.isArray(q.rubric)&&q.rubric.length>=3,q.id+' needs rubric criteria');}
}
for(const course of courses){
 check(!ids.has(course.id),course.id+' duplicate course');ids.add(course.id);subjectCounts[course.subject]=(subjectCounts[course.subject]||0)+1;
 check(subjects.some(s=>s.id===course.subject),course.id+' invalid subject');check([0,1,2].includes(course.level),course.id+' invalid level');check(Array.isArray(course.outcomes)&&course.outcomes.length>=3,course.id+' lacks measurable outcomes');
 check(course.modules.length===6,course.id+' needs six modules');check(course.sources.length>=3,course.id+' needs three consulted references');
 const sourceIds=new Set(course.sources.map(s=>s.id));check(sourceIds.size===course.sources.length,course.id+' duplicate source IDs');
 for(const source of course.sources){check(/^https:\/\//.test(source.url),course.id+' non-HTTPS source');check(source.scope&&source.licenseNote&&source.accessed,course.id+' incomplete source metadata');}
 check(course.review?.status==='Source-informed draft',course.id+' overclaims review');check(wordCount(course.review?.notes)>8,course.id+' missing review limitations');
 for(const id of course.prerequisites)check(courseIds.has(id)||process.argv.includes('--partial'),course.id+' broken prerequisite '+id);
 for(const module of course.modules){
  check(!ids.has(module.id),module.id+' duplicate module');ids.add(module.id);check(module.lessons.length===4,module.id+' needs four lessons');check(module.checkpoint.length>=2,module.id+' lacks integrated checkpoint');module.checkpoint.forEach(q=>question(q,module.id));
  for(const lesson of module.lessons){
   lessons++;check(!lessonIds.has(lesson.id),lesson.id+' duplicate lesson');lessonIds.add(lesson.id);check(lesson.id.startsWith(course.id+'-'),lesson.id+' course ID mismatch');check(lesson.sections.length>=2,lesson.id+' missing explanation sections');
   const body=[...lesson.sections.map(s=>s.text),lesson.worked.context,...lesson.worked.steps.map(s=>s.explanation),lesson.worked.result,lesson.worked.check].join(' '),count=wordCount(body);words+=count;minimum=Math.min(minimum,count);check(count>=180,lesson.id+' teaching too thin: '+count+' words');
   for(const section of lesson.sections){check(wordCount(section.text)>=25,lesson.id+' insufficient explanation section');const normalized=section.text.toLowerCase().replace(/\s+/g,' ').trim();if(texts.has(normalized))issues.push(lesson.id+' repeats explanation from '+texts.get(normalized));else texts.set(normalized,lesson.id);}
   check(lesson.worked.steps.length>=3,lesson.id+' lacks worked steps');check(lesson.practice.length>=2,lesson.id+' lacks meaningful practice');lesson.practice.forEach(q=>question(q,lesson.id));check(lesson.connections.length>=1,lesson.id+' isolated from reference library');
   for(const connection of lesson.connections){check(conceptIds.has(connection.conceptId),lesson.id+' broken concept link '+connection.conceptId);check(wordCount(connection.reason)>=5,lesson.id+' unexplained concept connection');}
   check(lesson.sourceIds.length>=1&&lesson.sourceIds.every(id=>sourceIds.has(id)),lesson.id+' missing/broken source IDs');check(lesson.recap.length>=3&&wordCount(lesson.transfer)>=8,lesson.id+' incomplete recap/transfer');
   const v=lesson.visual;visuals[v?.type]=(visuals[v?.type]||0)+1;check(v?.title&&v?.alt&&v?.caption&&v?.sourceNote,lesson.id+' incomplete visual explanation/provenance');
   if(v?.type==='table'){check(v.columns.length>=2&&v.rows.length>=2,lesson.id+' empty table');check(v.rows.every(row=>row.length===v.columns.length),lesson.id+' ragged table');}
   else if(v?.type==='flow'){
    const nodes=new Set(v.nodes.map(n=>n.id));check(nodes.size===v.nodes.length&&nodes.size>=2,lesson.id+' invalid diagram nodes');for(const edge of v.edges){check(nodes.has(edge.from)&&nodes.has(edge.to),lesson.id+' diagram edge has no endpoint');if(edge.from===edge.to&&!/feedback|review|repeat|self|loop/i.test(edge.label||''))warnings.push(lesson.id+' unexplained self-loop');}
   }else if(['line','bar','scatter','pie'].includes(v?.type)){check(v.labels.length>=3&&v.series.length>0,lesson.id+' insufficient chart data');for(const series of v.series){check(series.values.length===v.labels.length,lesson.id+' chart lengths differ');check(series.values.every(value=>Array.isArray(value)?value.length===2&&value.every(Number.isFinite):Number.isFinite(value)),lesson.id+' invalid chart value');if(v.type==='pie')check(series.values.every(value=>value>=0)&&series.values.reduce((a,b)=>a+b,0)>0,lesson.id+' invalid pie data');}}
   else check(false,lesson.id+' unknown visual type');
  }
 }
 check(course.modules.flatMap(m=>m.lessons).length===24,course.id+' does not have24 lessons');check(course.capstone?.brief&&course.capstone?.deliverables?.length>=2&&course.capstone?.rubric?.length>=3&&wordCount(course.capstone?.modelApproach)>=15,course.id+' incomplete application project');
}
const visiting=new Set(),visited=new Set();function visit(id){if(visiting.has(id)){issues.push('Prerequisite cycle at '+id);return;}if(visited.has(id))return;visiting.add(id);for(const pre of courses.find(c=>c.id===id)?.prerequisites||[])if(courseIds.has(pre))visit(pre);visiting.delete(id);visited.add(id);}courses.forEach(c=>visit(c.id));
if(!process.argv.includes('--partial')){check(courses.length===39,'Expected39 courses; found '+courses.length);for(const s of subjects)check(subjectCounts[s.id]===3,s.id+' requires three courses');check(lessons===936,'Expected936 substantive lessons');}
const report={courses:courses.length,lessons,activities:questions,teachingWords:words,minimumTeachingWords:minimum,subjects:subjectCounts,visuals,issues,warnings};
if(process.argv.includes('--json'))console.log(JSON.stringify(report,null,2));else{console.log(JSON.stringify({...report,issues:issues.slice(0,60)},null,2));if(issues.length>60)console.log('Additional issues: '+(issues.length-60));}
if(issues.length)process.exitCode=1;
