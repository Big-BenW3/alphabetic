const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),files=[];
for(const directory of ['.','courses','tests'])for(const name of fs.readdirSync(path.join(root,directory)))if(/\.(?:js|cjs)$/.test(name))files.push(path.join(directory,name));
for(const file of files)new vm.Script(fs.readFileSync(path.join(root,file),'utf8'),{filename:file});
console.log(`PASS syntax for ${files.length} application, curriculum and test scripts`);
