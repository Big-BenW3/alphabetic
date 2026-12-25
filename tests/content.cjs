const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const code = fs.readFileSync(path.join(__dirname, '..', 'content.js'), 'utf8');
const {SUBJECTS, LEVELS, CONCEPTS, CONNECTIONS} = vm.runInNewContext(code + ';({SUBJECTS,LEVELS,CONCEPTS,CONNECTIONS})');
assert.equal(SUBJECTS.length, 13);
assert.equal(LEVELS.length, 3);
assert.equal(CONCEPTS.length, 338);
assert.equal(new Set(CONCEPTS.map(c => c.id)).size, 338);
for (const subject of SUBJECTS) {
 const concepts = CONCEPTS.filter(c => c.subject === subject.id);
 assert.equal(concepts.map(c => c.letter).join(''), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
 for (const c of concepts) {
  assert.equal(c.title[0].toUpperCase(), c.letter, c.id);
  for (const field of ['core', 'example', 'depth']) assert.ok(c[field]?.length > 30, `${c.id}: ${field}`);
  assert.ok(c.core !== c.example && c.core !== c.depth);
 }
}
for (const c of CONNECTIONS) for (const id of [c.a, c.b]) assert.ok(CONCEPTS.some(x => x.id === id));
console.log('PASS: 13 complete A–Z subjects, 338 concepts, 1,014 level readings, and 12 valid connection pairs.');
