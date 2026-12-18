import fs from 'node:fs'
const site=JSON.parse(fs.readFileSync('src/data/site.json'))
const all=JSON.parse(fs.readFileSync('src/data/products.json'))
const base=site.baseUrl.replace(/\/$/,'')
const pages=[['/','Printing, Outdoor Advertising & Digital Marketing in Bengaluru | Gajanana',site.hero.text,'hero.jpg'],['/services','Printing & Advertising Services in Bengaluru | Gajanana','Explore printing, outdoor advertising and digital marketing services across Karnataka.','svc-flex-printing.jpg'],['/packages','Business packages | Gajanana','Combine printing and promotional services in one quotation.','svc-visiting-cards.jpg'],['/work','Project & design showcase | Gajanana','Explore printing and signage examples.','project-1.jpg'],['/clients','Industries we serve | Gajanana','Printing and promotions for businesses and institutions.','hero.jpg'],['/about','About us | Gajanana',site.hero.text,'hero.jpg'],['/contact','Contact | Gajanana','Contact Gajanana Printing & Promotions for a quotation.','hero.jpg'],['/privacy','Privacy Policy | Gajanana','How we handle information.','hero.jpg'],['/terms','Terms & Conditions | Gajanana','Terms for quotations and orders.','hero.jpg'],...all.filter(p=>p.visible).map(p=>['/services/'+p.id,p.title+' in Bengaluru | Gajanana',p.description,p.image])]
const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.map(([path])=>'<url><loc>'+base+path+'</loc></url>').join('\n')+'\n</urlset>\n'
const robots='User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /dashboard\nDisallow: /quote\nSitemap: '+base+'/sitemap.xml\n'
fs.writeFileSync('public/sitemap.xml',xml);fs.writeFileSync('public/robots.txt',robots)
if(fs.existsSync('dist/index.html')){
 const template=fs.readFileSync('dist/index.html','utf8')
 const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
 for(const [path,title,desc,image] of [...pages,['/quote','Quotation basket | Gajanana','Prepare your quotation.','hero.jpg'],['/dashboard','Dashboard | Gajanana','Private analytics dashboard.','hero.jpg']]){
  const head=template.replace(/<title>.*?<\/title>/s,'').replace(/<meta[^>]+(?:name="description"|property="og:[^"]+")[^>]*>/g,'').replace('</head>', '<title>'+esc(title)+'</title><meta name="description" content="'+esc(desc)+'"><link rel="canonical" href="'+base+path+'"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(desc)+'"><meta property="og:type" content="website"><meta property="og:url" content="'+base+path+'"><meta property="og:image" content="'+base+'/images/'+image+'"><meta name="twitter:card" content="summary_large_image">'+(['/quote','/dashboard'].includes(path)?'<meta name="robots" content="noindex,follow">':'')+'</head>')
  const dest=path==='/'?'dist/index.html':'dist'+path+'.html';fs.mkdirSync(dest.slice(0,dest.lastIndexOf('/')),{recursive:true});fs.writeFileSync(dest,head)
 }
 fs.writeFileSync('dist/sitemap.xml',xml);fs.writeFileSync('dist/robots.txt',robots)
}
console.log('SEO metadata prepared for '+pages.length+' indexable pages')
