const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),context=vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(root,'offline-manifest.js'),'utf8'),context);
const manifest=context.ALPHABETIC_OFFLINE,html=fs.readFileSync(path.join(root,'index.html'),'utf8'),worker=fs.readFileSync(path.join(root,'sw.js'),'utf8');
assert.equal(new Set(manifest.files).size,manifest.files.length);
assert.ok(worker.includes(manifest.worker.slice(2))===false,'worker must not import itself');
for(const file of manifest.files){const name=file.split('?')[0];assert.ok(fs.existsSync(path.join(root,name)),`Missing offline asset ${file}`);}
for(const match of html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)="([^"]+)"/g)){const asset=match[1];assert.ok(!/^https?:/.test(asset),'Remote runtime asset '+asset);assert.ok(manifest.files.includes('./'+asset),'Uncached runtime asset '+asset);}
assert.ok(worker.includes("importScripts('./offline-manifest.js?"));
assert.ok(worker.includes(manifest.worker.split('?')[1]),'worker release differs');
assert.ok(fs.readFileSync(path.join(root,'app.js'),'utf8').includes('ALPHABETIC_OFFLINE.files.map'));
console.log(`PASS ${manifest.cache}: all ${manifest.files.length} offline entries exist; every page asset is bundled and cached`);
