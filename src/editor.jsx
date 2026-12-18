import {useState} from 'react'
import {createRoot} from 'react-dom/client'
import siteIn from './data/site.json'
import prodIn from './data/products.json'
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
const o2t=o=>(o||[]).map(x=>x.key+': '+x.choices.map(c=>c.name||c).join(', ')).join('\n')
const t2o=t=>t.split('\n').filter(l=>l.includes(':')).map(l=>{const i=l.indexOf(':');return{key:l.slice(0,i).trim(),choices:l.slice(i+1).split(',').map(s=>s.trim()).filter(Boolean)}})
const getP=(o,p)=>p.split('.').reduce((a,k)=>a?.[k],o)
const setP=(o,p,v)=>{const c=structuredClone(o);const ks=p.split('.');let t=c;ks.slice(0,-1).forEach(k=>t=t[k]=t[k]||{});t[ks.at(-1)]=v;return c}
const SF=[['hero.eyebrow','Hero small heading'],['hero.title','Hero headline'],['hero.text','Hero text'],['phoneDisplay','Phone (as shown)'],['whatsapp','WhatsApp number (91 + 10 digits)'],['email','Email'],['address','Address'],['hours','Business hours'],['mapUrl','Google Maps link'],['serviceArea','Service area'],['catalogueUrl','Catalogue PDF URL'],['baseUrl','Website domain'],['social.instagram','Instagram URL'],['social.justdial','JustDial URL'],['social.facebook','Facebook URL'],['social.youtube','YouTube URL'],['social.linkedin','LinkedIn URL']]
function check(P,S){const e=[],ids=new Set()
  P.forEach(p=>{const w=p.title||p.id||'?';if(!p.id)e.push(`${w}: missing id`);if(ids.has(p.id))e.push(`${w}: duplicate id`);ids.add(p.id);['title','category','description'].forEach(k=>!p[k]&&e.push(`${w}: missing ${k}`))})
  if(!/^91\d{10}$/.test(S.whatsapp||''))e.push('Site: WhatsApp number must be 91 + 10 digits')
  ;['mapUrl','social.instagram','social.justdial','social.facebook','social.youtube','social.linkedin'].forEach(k=>{const v=getP(S,k);if(v&&!/^https?:\/\//.test(v))e.push(`Site: ${k} must start with https://`)})
  if(S.email&&!/^\S+@\S+\.\S+$/.test(S.email))e.push('Site: email looks invalid');return e}
const dl=(n,d)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(d,null,2)+'\n'],{type:'application/json'}));a.download=n;a.click()}
function App(){
  const [P,setPs]=useState(prodIn),[S,setS]=useState(siteIn),[i,setI]=useState(0),[tab,setTab]=useState('p'),[errs,setErrs]=useState(null),[q,setQ]=useState(''),[txt,setTxt]=useState(null)
  const p=P[i]||P[0],up=(k,v)=>setPs(P.map((x,j)=>j===i?{...x,[k]:v}:x))
  const move=d=>{const j=i+d;if(j<0||j>=P.length)return;const c=[...P];[c[i],c[j]]=[c[j],c[i]];setPs(c);setI(j)}
  const add=()=>{const t=prompt('New product name?');if(!t)return;setPs([...P,{id:slug(t),category:p.category,title:t,description:'',options:[],visible:true}]);setI(P.length)}
  const del=()=>{if(confirm(`Delete "${p.title}"?`)){setPs(P.filter((_,j)=>j!==i));setI(0)}}
  const exp=w=>{const e=check(P,S);setErrs(e);if(!e.length)w==='p'?dl('products.json',P):dl('site.json',S)}
  return <><header><b>Gajanana — Local Content Editor</b><small>Runs only on your computer (npm run editor). Not part of the live website and not a secured admin. Export the JSON, replace the file in src/data, then commit and push.</small></header>
  <main><aside><div className="tabs"><button className="b" onClick={()=>setTab('p')}>Products</button><button className="b" onClick={()=>setTab('s')}>Site details</button></div>
    {tab==='p'&&<><input placeholder="Filter list" value={q} onChange={e=>setQ(e.target.value)}/><button className="b" onClick={add}>+ Add product</button>
    <ul>{P.map((x,j)=>x.title.toLowerCase().includes(q.toLowerCase())&&<li key={x.id+j} className={j===i?'on':''}><button onClick={()=>setI(j)}>{x.title}{!x.visible&&' (hidden)'}</button></li>)}</ul></>}</aside>
  <section>{errs&&(errs.length?<div className="err"><b>Fix these before exporting:</b><ul>{errs.map(e=><li key={e}>{e}</li>)}</ul></div>:<div className="ok">Valid. File downloaded — replace it in <code>src/data/</code>, run <code>npm run validate</code>, then commit and push.</div>)}
  {tab==='s'?<><h2>Site details</h2>{SF.map(([k,l])=><div key={k}><label>{l}</label><input value={getP(S,k)||''} onChange={e=>setS(setP(S,k,e.target.value))}/></div>)}
    <label>Industries served (comma separated)</label><input value={(S.industries||[]).join(', ')} onChange={e=>setS({...S,industries:e.target.value.split(',').map(s=>s.trim()).filter(Boolean)})}/>
    <button className="b p" onClick={()=>exp('s')}>Validate & download site.json</button></>
  :<><h2>{p.title}</h2><div className="g2"><div><label>Name</label><input value={p.title} onChange={e=>up('title',e.target.value)}/></div>
    <div><label>Category</label><input list="cats" value={p.category} onChange={e=>up('category',e.target.value)}/><datalist id="cats">{[...new Set(P.map(x=>x.category))].map(c=><option key={c}>{c}</option>)}</datalist></div></div>
    <label>Description</label><textarea rows="3" value={p.description} onChange={e=>up('description',e.target.value)}/>
    <label>Image file name (inside public/images)</label><input value={p.image||''} onChange={e=>up('image',e.target.value||undefined)}/>
    <label><input type="checkbox" checked={p.visible} onChange={e=>up('visible',e.target.checked)}/> Visible on website</label>
    <label>Options — one per line, e.g. <code>Size: A4, A5, A3</code></label>
    <textarea rows="4" value={txt??o2t(p.options)} onChange={e=>{setTxt(e.target.value);up('options',t2o(e.target.value))}} onBlur={()=>setTxt(null)}/>
    <p><button className="b" onClick={()=>move(-1)}>↑ Move up</button><button className="b" onClick={()=>move(1)}>↓ Move down</button><button className="b" onClick={del}>Delete product</button></p>
    <button className="b p" onClick={()=>exp('p')}>Validate & download products.json</button></>}</section></main></>}
createRoot(document.getElementById('root')).render(<App/>)
