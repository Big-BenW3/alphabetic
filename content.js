/* Original concise teaching notes. No network, generated responses, or runtime dependencies. */
const SUBJECTS = [
  ['math','Mathematics','∑','Patterns, proof, and the language of quantity.','#dfeaff'],
  ['physics','Physics','↗','Matter, energy, and the rules of change.','#e8e1ff'],
  ['chemistry','Chemistry','⚗','The small-scale structure of our material world.','#d8f1eb'],
  ['biology','Biology','❋','Living systems, from cells to ecosystems.','#e4efce'],
  ['medicine','Medicine','+','How we study health, illness, and evidence.','#ffe4e4'],
  ['engineering','Engineering','⚙','Turning constraints into useful systems.','#ffead2'],
  ['computing','Computer science','⌘','Computation, information, and reliable software.','#dcecf2'],
  ['arts','Arts','◒','Making, interpreting, and experiencing form.','#f5dff1'],
  ['humanities','Humanities','¶','Ideas, histories, cultures, and human meaning.','#eee3d5'],
  ['law','Law','§','Institutions, rights, and legal reasoning.','#e3e5f7'],
  ['languages','Languages','文','How language carries sound, structure, and meaning.','#f9e8bd'],
  ['business','Business','↗','Value, organizations, and decisions under uncertainty.','#d7eee7'],
  ['practical','Practical life','⌂','Everyday skills for capable, considered living.','#e3eaf0']
].map(([id,name,icon,description,color])=>({id,name,icon,description,color}));
const LEVELS = ['Foundations','Intermediate','Advanced'];
// Each row is A–Z: concept | core model | application | deeper analysis.
const RAW = {};
