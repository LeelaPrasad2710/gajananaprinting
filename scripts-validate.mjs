import fs from 'node:fs'
const read=name=>JSON.parse(fs.readFileSync('src/data/'+name+'.json','utf8'))
const products=read('products'),ids=new Set(),site=read('site'),packages=read('packages');let bad=0
const err=m=>{console.error('✗',m);bad++}
for(const p of products){
 for(const k of ['id','title','category','description','image'])if(!p[k])err(p.id+': missing '+k)
 if(ids.has(p.id))err('duplicate id '+p.id);ids.add(p.id)
 if(!p.image?.endsWith('.jpg'))err(p.id+': JPEG filename required')
 if(!fs.existsSync('public/images/'+p.image))err(p.id+': image missing')
 else{const bytes=fs.readFileSync('public/images/'+p.image);if(bytes[0]!==255||bytes[1]!==216||bytes[2]!==255)err(p.id+': invalid JPEG signature')}
 if(!Array.isArray(p.options))err(p.id+': options missing')
}
for(const name of fs.readdirSync('public/images').filter(n=>n.endsWith('.jpg'))){const b=fs.readFileSync('public/images/'+name);if(b[0]!==255||b[1]!==216||b[2]!==255)err(name+': invalid JPEG signature')}
for(const p of read('projects'))if(!fs.existsSync('public/images/'+p.image))err('project image missing: '+p.image)
for(const p of packages)for(const id of p.services)if(!ids.has(id))err(p.title+': unknown service '+id)
for(const id of [...site.popular,...site.featured])if(!ids.has(id))err('unknown featured service '+id)
console.log(bad?bad+' problem(s)':'OK — '+products.length+' products valid, '+packages.length+' packages valid, all JPG signatures verified');process.exit(bad?1:0)
