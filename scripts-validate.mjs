import fs from 'node:fs'
const P=JSON.parse(fs.readFileSync('src/data/products.json','utf8'));const ids=new Set();let bad=0
const err=m=>{console.error('✗',m);bad++}
for(const p of P){for(const k of ['id','title','category','description'])if(!p[k])err(`${p.id||'?'}: missing ${k}`)
 if(ids.has(p.id))err('duplicate id '+p.id);ids.add(p.id)
 if(p.image&&!fs.existsSync('public/images/'+p.image))err(`${p.id}: image public/images/${p.image} not found`)}
for(const p of JSON.parse(fs.readFileSync('src/data/projects.json','utf8')))if(!fs.existsSync('public/images/'+p.image))err(`project ${p.title}: image missing`)
console.log(bad?`${bad} problem(s)`:`OK — ${P.length} products valid`);process.exit(bad?1:0)
