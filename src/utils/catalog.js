export const normalize = s => String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
export function searchProducts(products, query='', category='', sort='relevance', synonyms={}){
 const q=normalize(query)
 const aliases=Object.entries(synonyms).filter(([key])=>normalize(key)===q).map(([,v])=>normalize(v))
 const phrases=[q,...aliases].filter(Boolean)
 const score=p=>{
  if(!q)return 1
  const title=normalize(p.title),cat=normalize(p.category)
  return Math.max(0,...phrases.map(t=>{
   if(title===t)return 100
   if(title.includes(t))return 80
   const tokens=t.split(' ').map(w=>w.replace(/s$/,''))
   if(tokens.every(w=>title.includes(w)))return 60
   if(tokens.every(w=>(title+' '+cat).includes(w)))return 20
   return 0
  }))
 }
 return products.filter(p=>p.visible&&(!category||p.category===category)).map(p=>({p,score:score(p)})).filter(x=>x.score>0).sort((a,b)=>sort==='category'?a.p.category.localeCompare(b.p.category)||a.p.title.localeCompare(b.p.title):sort==='name'?a.p.title.localeCompare(b.p.title):b.score-a.score||a.p.title.localeCompare(b.p.title)).map(x=>x.p)
}
export const validQty=value=>!value||/^[1-9]\d{0,8}$/.test(String(value).trim())
export function quoteMessage(items,customer={}){
 const lines=['Hello Gajanana Printing & Promotions, I would like a quotation.','']
 items.forEach((item,i)=>{
  lines.push((i+1)+'. '+item.title)
  if(item.qty)lines.push('Quantity / units: '+item.qty)
  Object.entries(item.sel||{}).forEach(([k,v])=>{if(v)lines.push(k+': '+v)})
  if(item.details)lines.push('Requirements: '+item.details)
  if(item.artwork)lines.push('Artwork to attach separately: '+item.artwork)
  lines.push('')
 })
 for(const [key,label] of [['name','Name'],['phone','Phone'],['email','Email'],['location','Delivery / campaign location'],['notes','Additional notes']])if(customer[key])lines.push(label+': '+customer[key])
 return lines.join('\n')
}
export function readBasket(storage,products){
 try{const data=JSON.parse(storage.getItem('gajanana.quote.v2')||'[]');return Array.isArray(data)?data.filter(x=>x&&typeof x.key==='string'&&products.some(p=>p.visible&&p.id===x.id)).map(x=>({...x,title:products.find(p=>p.id===x.id).title})):[]}catch{return []}
}
