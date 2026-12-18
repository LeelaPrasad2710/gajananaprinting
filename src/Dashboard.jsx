import {useState,useEffect,useMemo} from 'react'
import site from './data/site.json'
const LAB={whatsapp:'WhatsApp button clicks',call:'Call button clicks',email:'Email link clicks',instagram:'Instagram clicks',justdial:'JustDial clicks',quote:'Product quote requests',enquiry:'Other-service enquiries'}
const sample=n=>Array.from({length:n},(_,i)=>{const d=new Date(Date.now()-(n-1-i)*864e5).toISOString().slice(0,10),v=40+((i*37)%55),o={views:v,visits:Math.round(v*.6),'c:whatsapp':Math.round(v/9),'c:call':Math.round(v/20),'c:instagram':Math.round(v/25),'c:quote':Math.round(v/30),'c:enquiry':Math.round(v/45),'p:/':Math.round(v*.4),'p:/services':Math.round(v*.3),'p:/contact':Math.round(v*.1)}
  for(let h=0;h<24;h++)o['h'+String(h).padStart(2,'0')]=Math.round(v/24*(h>=9&&h<=21?1.8:.3));return{date:d,data:o}})
const sum=(days,f)=>days.reduce((a,d)=>a+(f(d.data)||0),0)
function Bars({items,label}){const m=Math.max(1,...items.map(x=>x.v));return <div role="img" aria-label={label}><div className="bars">{items.map(x=><div key={x.k} className="bar" title={`${x.k}: ${x.v}`}><i style={{height:`${(x.v/m)*100}%`}}/></div>)}</div>
  <div className="bx"><span>{items[0]?.k}</span><span>{items[items.length-1]?.k}</span></div></div>}
export default function Dashboard(){
  const [key,setKey]=useState(()=>{try{return sessionStorage.getItem('dk')||''}catch{return''}});const [days,setDays]=useState(30);const [d,setD]=useState(null);const [err,setErr]=useState('');const [demo,setDemo]=useState(false);const [busy,setBusy]=useState(false);const [copied,setCopied]=useState(false)
  useEffect(()=>{document.title='Dashboard';let m=document.querySelector('meta[name=robots]');if(!m){m=document.createElement('meta');m.name='robots';document.head.appendChild(m)};m.content='noindex,nofollow';return()=>m.setAttribute('content','index,follow')},[])
  const load=async(n=days,k=key)=>{setBusy(true);setErr('');try{const r=await fetch('/api/stats?days='+n,{headers:{'x-dashboard-key':k}});const j=await r.json().catch(()=>({}))
    if(!r.ok){setD(null);setErr(j.message||'Could not load the dashboard.')}else{setD(j.days);setDemo(false);try{sessionStorage.setItem('dk',k)}catch{}}}catch{setErr('Could not reach the server. The dashboard works on the hosted site after setup.')}setBusy(false)}
  const rows=demo?sample(days):d
  const s=useMemo(()=>{if(!rows)return null;const hrs=Array.from({length:24},(_,h)=>({k:String(h).padStart(2,'0')+':00',v:sum(rows,x=>x['h'+String(h).padStart(2,'0')])}))
    const pages={};rows.forEach(r=>Object.entries(r.data).forEach(([k,v])=>k.startsWith('p:')&&(pages[k.slice(2)]=(pages[k.slice(2)]||0)+v)))
    const clicks=Object.keys(LAB).map(t=>({t,v:sum(rows,x=>x['c:'+t])}));return{views:sum(rows,x=>x.views),visits:sum(rows,x=>x.visits),totalClicks:clicks.reduce((a,c)=>a+c.v,0),today:rows[rows.length-1]?.data.views||0,hrs,clicks,pages:Object.entries(pages).sort((a,b)=>b[1]-a[1]).slice(0,8)}},[rows])
  return <main className="wrap page dash"><h1>Website Dashboard</h1>{!site.analyticsEnabled&&<p className="warn">Live analytics are disabled in the no-database configuration. You can view the sample layout below.</p>}
    {!rows?<form className="qf narrow" onSubmit={e=>{e.preventDefault();load()}}><p>Enter your dashboard key to see how many people viewed your website and clicked your links. Counts are anonymous — no visitor data is stored.</p>
      <div><label htmlFor="dk">Dashboard key</label><input id="dk" type="password" value={key} onChange={e=>setKey(e.target.value)} autoComplete="current-password"/></div>
      {err&&<em className="er">{err}</em>}<button className="btn red" disabled={!site.analyticsEnabled||!key||busy}>{busy?'Loading…':'Open dashboard'}</button>
      <button type="button" className="btn ghost" onClick={()=>setDemo(true)}>See a layout preview with sample numbers</button></form>
    :<>{demo&&<p className="warn">SAMPLE DATA — these numbers are made up to show the layout. <button className="linkb" onClick={()=>setDemo(false)}>Close preview</button></p>}
      <div className="drange"><label htmlFor="dr">Period</label><select id="dr" value={days} onChange={e=>{const n=+e.target.value;setDays(n);demo||load(n)}}><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option></select></div>
      <div className="kpis">{[['Page views',s.views],['Visits',s.visits],['Views today',s.today],['Link & button clicks',s.totalClicks]].map(([a,b])=><div key={a} className="kpi"><b>{b.toLocaleString('en-IN')}</b><span>{a}</span></div>)}</div>
      <section className="dcard"><h2>Views per day</h2><Bars label="Page views per day" items={rows.map(r=>({k:r.date,v:r.data.views||0}))}/></section>
      <section className="dcard"><h2>Busiest hours (India time)</h2><Bars label="Page views by hour" items={s.hrs}/></section>
      <div className="two"><section className="dcard"><h2>Clicks</h2><ul className="dl">{s.clicks.map(c=><li key={c.t}><span>{LAB[c.t]}</span><b>{c.v}</b></li>)}</ul></section>
      <section className="dcard"><h2>Most viewed pages</h2><ul className="dl">{s.pages.length?s.pages.map(([p,v])=><li key={p}><span>{p}</span><b>{v}</b></li>):<li><span>No data yet</span></li>}</ul></section></div>
      <section className="dcard"><h2>JustDial reply message</h2><p className="tmpl">{site.justdialMessage}</p><button className="btn ghost sm" onClick={()=>{navigator.clipboard?.writeText(site.justdialMessage);setCopied(true)}}>{copied?'Copied':'Copy message'}</button></section>
      <p className="note">“Visits” count one per browser session. All counts are anonymous and reset-free; the dashboard shows India time.</p></>}</main>}
