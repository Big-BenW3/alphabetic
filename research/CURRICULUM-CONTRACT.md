# Shared curriculum contract

Write a classic browser script containing `globalThis.ALPHABETIC_COURSES = (globalThis.ALPHABETIC_COURSES || []).concat([...]);`. It must also evaluate in Node `vm` without a DOM. All strings are original authored explanations, not copied source passages. No HTML in teaching strings; use plain text and Unicode math where useful.

## Course

`{id, subject, level, title, summary, outcomes:[3+ strings], prerequisites:[courseIds], sources:[{id,title,url,publisher,scope,licenseNote,accessed}], modules:[...], capstone:{title,brief,deliverables:[strings],rubric:[strings],modelApproach}, review:{status,notes}}`

- IDs: `<subject>-foundations`, `<subject>-intermediate`, `<subject>-advanced`; level 0/1/2. Existing subject IDs: math,physics,chemistry,biology,medicine,engineering,computing,arts,humanities,law,languages,business,practical.
- Exactly six modules per course, four lessons per module, 24 genuinely distinct substantive lessons. Each module `{id,title,summary,lessons:[...],checkpoint:[2+ question objects]}`.
- Recommended course prerequisites: intermediate requires same subject foundations; advanced requires same subject intermediate. Additional prerequisites only when actually required, and never circular. All lessons remain freely accessible.
- Source IDs are unique within course. Include 3+ actually consulted professional sources/course where available; sources may recur across course levels with precise scope. Record honest access/license limitations. Do not invent citations or quote books. Existing source IDs are not evidence of external expert review.
- review.status = "Source-informed draft". review.notes clearly says independent subject/editorial review is pending, especially medicine/law/engineering. No unsupported mastery/professional qualification claims.

## Lesson

`{id,title,objective,lead,sections:[{heading,text},{heading,text}],worked:{title,context,steps:[{label,explanation},...],result,check},misconception:{claim,correction},practice:[question,question,...],visual:{...},connections:[{conceptId,reason}],sourceIds:[sourceIds],recap:[3 short strings],transfer}`

- Lesson IDs `<courseId>-01` through `-24`, in sequence. Module IDs `<courseId>-m1`...`-m6`.
- At least two substantial topic-specific explanation sections. Aim 180–300+ words of actual original teaching and worked reasoning per lesson (sections + worked, excluding a lead that repeats teaching), not padded boilerplate. Professional beginner-friendly explanations, explicit assumptions, concrete cases, units and computations where relevant. Higher levels genuinely deepen material.
- Worked example has at least three explanatory steps, a concrete result, and an independent check or interpretation. Qualitative subjects use a worked analysis, not fake arithmetic.
- At least two practice items/lesson. One objectively gradable application/interpretation where appropriate plus another application/reflection. No merely matching a title to its definition. Give feedback and hints.
- Connect 1–3 valid A–Z concept IDs with a meaningful stated relationship. Existing IDs are `<subject>-A` ... `-Z`; see content.js. Prefer at least one connection into another subject when genuinely justified. Do not invent IDs. Concept connections may be cyclic; prerequisites must not be.
- SourceIds map to actually consulted course sources. Multiple lessons can share a source, with course-source.scope describing chapters/topics. Explain or flag nuanced and contested claims.

## Questions

Choice: `{id,type:"choice",prompt,options:[four distinct strings],answer:0..3,explanation,hints:[2 strings],misconception}`.

Number: `{id,type:"number",prompt,answer:number,tolerance:nonnegativeNumber,unit:string,explanation,hints:[2 strings],misconception}`. No eval or arbitrary answer code. Include units in prompt. Prefer exact arithmetic or explicitly justified tolerances.

Reflection: `{id,type:"reflection",prompt,modelAnswer,rubric:[3 strings],hints:[2 strings],explanation}`. Clearly self-assessed; no automatic correctness/qualification claim.

Question IDs unique globally, e.g. `<lessonId>-q1` and `<moduleId>-check1`. Module checkpoints should integrate prior lessons, rather than repeat identical lesson prompts.

## Visuals (one meaningful visual per lesson)

Use numerical charts only when numbers help explain a real relationship. Never invent percentages for qualitative concepts. Illustrative model values are explicitly labeled illustrative, with assumptions; empirical values require a data source.

- Charts: `{type:"line"|"bar"|"scatter"|"pie",title,caption,alt,sourceNote,xLabel,yLabel,labels:[strings or numbers],series:[{name,values:[numbers]}]}`. Same lengths, finite numbers. Provide at least 3 meaningful observations. Scatter values can use x-y pairs; all other values numeric. Pie nonnegative and interpretable parts of a specified whole.
- Flow diagram: `{type:"flow",title,caption,alt,sourceNote,nodes:[{id,label,detail}],edges:[{from,to,label}]}`. 3–7 nodes, valid endpoints, informative labels. Loops allowed if explicitly explained as feedback, not accidental self-loops. Renderer will use custom SVG with a text equivalent.
- Comparison/source/decision table: `{type:"table",title,caption,alt,sourceNote,columns:[strings],rows:[[strings or numbers],...]}`. 3+ rows; all rows match column count. Tables are legitimate visuals for law/history/language and should explain a relationship rather than decorate a paragraph.

## Authoring and handoff

You own only your allocated course pack and research log. Use your own work/ prefix for scratch scripts. Do not edit app.js/content.js/index/styles/shared tests or git. Validate JS syntax and course/lesson counts in your pack. In final response report actual words/lessons, consulted sources, gaps, and concerns. If the scope cannot be responsibly met, tell me promptly rather than silently generating generic filler or claiming completion.
