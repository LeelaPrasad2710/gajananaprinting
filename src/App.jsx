import {useState,useMemo,useEffect,useRef,createContext,useContext} from 'react'
import {Routes,Route,Link,NavLink,useParams,useLocation} from 'react-router-dom'
import site from './data/site.json'
import all from './data/products.json'
import projects from './data/projects.json'
import clients from './data/clients.json'
import {buildMessage,waUrl} from './utils/whatsapp'
import {img} from './utils/img'
import {useSeo} from './utils/useSeo'
import {track,trackView} from './utils/track'
import {sendEmail} from './utils/enquiry'
import Dashboard from './Dashboard.jsx'

const products=all.filter(p=>p.visible)
const cats=[...new Set(products.map(p=>p.category))]
const hue=s=>[...s].reduce((a,c)=>a+c.charCodeAt(0),0)%360
const WaCtx=createContext(()=>{})
const WA=({s=18})=><svg viewBox="0 0 24 24" width={s} height={s} aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2zm5.3 14.2c-.2.6-1.300 1.200-1.800 1.200-.5.100-1 .2-3.300-.7-2.800-1.100-4.600-4-4.700-4.200-.1-.2-1.100-1.500-1.100-2.800s.7-2 1-2.300c.2-.3.500-.3.700-.3h.5c.2 0 .4 0 .6.500l.9 2.100c.1.200.1.400 0 .5l-.4.600c-.1.200-.3.300-.1.600.2.300.8 1.300 1.700 2.100 1.100 1 2.100 1.300 2.400 1.400.3.100.5.100.6-.1l.9-1.100c.2-.3.400-.2.600-.1l2 .9c.3.100.5.200.5.300.100.100.100.700-.1 1.300z"/></svg>
const IG=()=><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.500" cy="6.500" r="1" fill="currentColor"/></svg>
const Ext=({href,t,children,...r})=><a href={href} target="_blank" rel="noopener noreferrer" onClick={()=>track(t)} {...r}>{children}</a>
const Tel=({children,...r})=><a href={`tel:+${site.whatsapp}`} onClick={()=>track('call')} {...r}>{children}</a>
const Mail=({children,...r})=><a href={`mailto:${site.email}`} onClick={()=>track('email')} {...r}>{children}</a>
function WaBtn({children,cls='btn ghost',msg}){const open=useContext(WaCtx);return <button type="button" className={cls} onClick={()=>open(msg)}><WA/>{children}</button>}

function Tile({p,cls='',src}){const [bad,setBad]=useState(false);const u=src||(p.image&&img(p.image))
  return u&&!bad?<img className={'tile '+cls} src={u} alt={p.title} loading="lazy" decoding="async" onError={()=>setBad(true)}/>:<div className={'tile '+cls} style={{'--h':hue(p.title)}} role="img" aria-label={p.title}><span>{p.title}</span></div>}

function WaModal({open,onClose}){
  const [msg,setMsg]=useState(site.waOptions[0].msg)
  useEffect(()=>{if(!open)return;const k=e=>e.key==='Escape'&&onClose();document.addEventListener('keydown',k);return()=>document.removeEventListener('keydown',k)},[open])
  if(!open)return null
  return <div className="modal" onClick={onClose}><div className="mbox" role="dialog" aria-modal="true" aria-labelledby="wat" onClick={e=>e.stopPropagation()}>
    <div className="mh"><h2 id="wat">Chat on WhatsApp</h2><button className="x" onClick={onClose} aria-label="Close">✕</button></div>
    <div className="bubble">{site.waGreeting}</div>
    <p className="lbl">Choose a topic</p>
    <div className="chips">{site.waOptions.map(o=><button type="button" key={o.label} className={'chip'+(msg===o.msg?' on':'')} onClick={()=>setMsg(o.msg)}>{o.label}</button>)}</div>
    <label htmlFor="wam">Your message (you can edit it)</label><textarea id="wam" rows="3" value={msg} onChange={e=>setMsg(e.target.value)}/>
    <a className="btn wa" href={waUrl(site.whatsapp,msg)} target="_blank" rel="noopener noreferrer" onClick={()=>{track('whatsapp');onClose()}}><WA/>Continue to WhatsApp</a>
    <Tel className="btn ghost">Or call {site.phoneDisplay}</Tel></div></div>}

function Header(){
  const [open,setOpen]=useState(false);const loc=useLocation()
  useEffect(()=>setOpen(false),[loc.pathname])
  return <header className="hdr"><div className="wrap hdr-in">
    <Link to="/" className="logo" aria-label="Gajanana Printing & Promotions home"><img className="logo-img" src={img('logo.png')} alt="Gajanana Printing & Promotions"/></Link>
    <button className="burger" aria-expanded={open} aria-controls="nav" onClick={()=>setOpen(!open)}>{open?'Close':'Menu'}</button>
    <nav id="nav" className={open?'open':''} aria-label="Main">
      <NavLink to="/" end>Home</NavLink>
      <div className="dd"><NavLink to="/services">Services ▾</NavLink><div className="dd-m">{cats.map(c=><Link key={c} to={`/services?cat=${encodeURIComponent(c)}`}>{c}</Link>)}</div></div>
      <NavLink to="/work">Our Work</NavLink><NavLink to="/clients">Clients</NavLink><NavLink to="/about">About Us</NavLink><NavLink to="/contact">Contact</NavLink>
      <Tel className="tel"><WA/>{site.phoneDisplay}</Tel>
      <Link className="btn red sm" to="/contact">Get a Quote →</Link>
    </nav></div></header>}

const SOC=[['facebook','f'],['instagram',null],['youtube','▶'],['linkedin','in'],['justdial','JD']]
function Footer(){const soc=SOC.filter(([k])=>site.social?.[k])
  return <footer>
  <div className="band"><div className="wrap band-in"><div className="band-b"><strong className="gold">{site.name}</strong><span>{site.tagline}</span><em>Quality Print. Lasting Impact.</em></div>
    <ul><li>Premium Quality Printing</li><li>On-Time Delivery</li><li>Pan-Karnataka Service</li></ul>
    <WaBtn cls="btn gold" >Chat on WhatsApp · {site.phoneDisplay}</WaBtn></div></div>
  <div className="wrap fgrid">
    <div><h4>Quick Links</h4><Link to="/">Home</Link><Link to="/services">Services</Link><Link to="/work">Our Work</Link><Link to="/clients">Clients</Link><Link to="/about">About Us</Link><Link to="/contact">Contact</Link></div>
    <div><h4>Our Services</h4>{cats.map(c=><Link key={c} to={`/services?cat=${encodeURIComponent(c)}`}>{c}</Link>)}</div>
    <div><h4>Contact Us</h4><Tel>{site.phoneDisplay}</Tel><Mail>{site.email}</Mail>{site.address&&<span>{site.address}</span>}{site.hours&&<span>Hours: {site.hours}</span>}<span>{site.serviceArea}</span>{site.mapUrl&&<Ext href={site.mapUrl}>View on Google Maps</Ext>}</div>
    <div><h4>Follow Us</h4><div className="soc">{soc.map(([k,l])=><Ext key={k} href={site.social[k]} t={k==='instagram'||k==='justdial'?k:undefined} aria-label={k==='justdial'?'JustDial':k}>{k==='instagram'?<IG/>:l}</Ext>)}</div>
      <p className="fsm">Offers & updates, straight on WhatsApp.</p><WaBtn cls="btn gold sm" msg="Hello, please share your latest offers and updates.">Get offers on WhatsApp</WaBtn></div>
  </div><div className="wrap copy"><span>© {new Date().getFullYear()} Gajanana Printing & Promotions. All rights reserved.</span><span className="legal"><Link to="/privacy">Privacy Policy</Link><Link to="/terms">Terms & Conditions</Link><a href="/sitemap.xml">Sitemap</a></span></div></footer>}

const ld={'@context':'https://schema.org','@type':'LocalBusiness',name:'Gajanana Printing & Promotions',telephone:'+'+site.whatsapp,email:site.email,areaServed:'Karnataka, India',description:site.hero.text,
  ...(site.address&&{address:{'@type':'PostalAddress',streetAddress:site.address,addressCountry:'IN'}}),...(site.hours&&{openingHours:site.hours}),...(site.mapUrl&&{hasMap:site.mapUrl}),
  sameAs:Object.values(site.social||{}).filter(Boolean)}

function Home(){
  useSeo('Gajanana Printing & Promotions | Printing & Signage in Karnataka',site.hero.text,ld)
  const rowRef=useRef();const go=d=>rowRef.current?.scrollBy({left:d*320,behavior:'smooth'})
  const feat=site.featured.map(id=>products.find(p=>p.id===id)).filter(Boolean)
  const pop=site.popular.map(id=>products.find(p=>p.id===id)).filter(Boolean)
  const [a,b]=[site.hero.title.replace(/seen\.$/,''),'seen.']
  return <>
  <section className="hero"><div className="wrap hero-in"><div className="hero-t">
    <p className="eyebrow">{site.hero.eyebrow}</p><h1>{a}<span className="red">{b}</span></h1><p className="lead">{site.hero.text}</p>
    <div className="cta"><Link className="btn red" to="/contact">Get a Quote</Link><WaBtn>Chat on WhatsApp</WaBtn></div></div>
    <div className="hero-img" role="img" aria-label="Colour printing press in operation" style={{backgroundImage:`url(${img('hero.jpg')})`}}/></div></section>
  <section className="svc"><div className="wrap svc-in"><div className="svc-h"><h2>Our Services</h2><i className="ul"/>
      <div className="arrows"><button onClick={()=>go(-1)} aria-label="Scroll services left">‹</button><button onClick={()=>go(1)} aria-label="Scroll services right">›</button></div></div>
    <div className="row" ref={rowRef} tabIndex={0} aria-label="Services, scrollable">{feat.map(p=><Link key={p.id} to={`/services/${p.id}`} className="svc-c"><Tile p={p}/><b>{p.title}</b></Link>)}</div></div></section>
  <section className="three wrap">
    <div><div className="h-row"><h2>Popular Products</h2><Link to="/services">View All Services →</Link></div>
      <div className="pop">
  {pop.map(p => (
    <Link key={p.id} to={`/services/${p.id}`} className="pc">
      <Tile p={p} src={img(p.image)}/>
      <b>{p.title}</b>
      <span className="red">Request a Quote</span>
    </Link>
  ))}
</div></div>
    <div><h2>Our Clients</h2><p className="muted">Industries we serve</p><div className="inds">{site.industries.map(i=><span key={i} className="ind">{i}</span>)}</div></div>
    <div><div className="h-row"><h2>Our Projects</h2><Link to="/work">Explore our work →</Link></div>
      <div className="proj">{projects.slice(0,3).map(p=><Tile key={p.title} p={p} cls="sq"/>)}</div></div>
  </section></>}

function OtherEnquiry({title='Need something that is not in our list?'}){
  const [f,setF]=useState({name:'',phone:'',email:'',service:'',details:'',_honey:''});const [er,setEr]=useState({});const [st,setSt]=useState('')
  const set=k=>e=>setF({...f,[k]:e.target.value})
  const submit=async e=>{e.preventDefault();const n={}
    if(!f.name.trim())n.name='Enter your name.';if(!/^[6-9]\d{9}$/.test(f.phone.replace(/[\s+-]|^91/g,'')))n.phone='Enter a valid 10-digit mobile number.'
    if(f.email&&!/^\S+@\S+\.\S+$/.test(f.email))n.email='Enter a valid email.';if(!f.service.trim())n.service='Tell us which service you need.'
    if(f.details.trim().length<5)n.details='Add a few details about your requirement.'
    setEr(n);if(Object.keys(n).length||f._honey)return
    const msg=['Hello Gajanana Printing & Promotions, I need a service that is not in your list.','',`Service needed: ${f.service}`,`Details: ${f.details}`,'',`Name: ${f.name}`,`Phone: ${f.phone}`,f.email&&`Email: ${f.email}`].filter(x=>x!==false&&x!==undefined&&x!==null).join('\n')
    window.open(waUrl(site.whatsapp,msg),'_blank','noopener');track('enquiry');setSt('sending')
    const ok=await sendEmail({name:f.name,phone:f.phone,email:f.email||'not given',service:f.service,message:f.details});setSt(ok?'ok':'noemail')}
  return <form className="qf other" onSubmit={submit} noValidate><h2>{title}</h2><p className="muted">Tell us what you need. We receive it on WhatsApp and by email.</p>
    <div className="f2"><div><label htmlFor="o1">Your name</label><input id="o1" value={f.name} onChange={set('name')} aria-invalid={!!er.name}/>{er.name&&<em className="er">{er.name}</em>}</div>
    <div><label htmlFor="o2">Mobile number</label><input id="o2" type="tel" value={f.phone} onChange={set('phone')} aria-invalid={!!er.phone}/>{er.phone&&<em className="er">{er.phone}</em>}</div></div>
    <div><label htmlFor="o3">Email (optional)</label><input id="o3" type="email" value={f.email} onChange={set('email')}/>{er.email&&<em className="er">{er.email}</em>}</div>
    <div><label htmlFor="o4">Service you need</label><input id="o4" value={f.service} onChange={set('service')} placeholder="e.g. mug printing, standee, ID lanyards" aria-invalid={!!er.service}/>{er.service&&<em className="er">{er.service}</em>}</div>
    <div><label htmlFor="o5">Details</label><textarea id="o5" rows="3" value={f.details} onChange={set('details')} aria-invalid={!!er.details}/>{er.details&&<em className="er">{er.details}</em>}</div>
    <input className="hp" tabIndex="-1" autoComplete="off" aria-hidden="true" value={f._honey} onChange={set('_honey')}/>
    <button className="btn red" type="submit" disabled={st==='sending'}><WA/>{st==='sending'?'Sending…':'Send enquiry'}</button>
    {st&&st!=='sending'&&<p className="ok" role="status">WhatsApp should have opened with your message. Press Send in WhatsApp to deliver it. {st==='ok'?'A copy was also emailed to our team.':'We could not email a copy right now, so please make sure you press Send in WhatsApp.'}</p>}</form>}

function Services(){
  useSeo('Printing Services & Catalogue | Gajanana Printing & Promotions','Browse visiting cards, flyers, flex, banners, stickers, T-shirt printing and more across Karnataka.')
  const [q,setQ]=useState('');const [cat,setCat]=useState(new URLSearchParams(useLocation().search).get('cat')||'');const [sort,setSort]=useState('name')
  const list=useMemo(()=>{let t=q.toLowerCase().trim();for(const[k,v]of Object.entries(site.synonyms))if(t&&t.includes(k))t+=' '+v
    return products.filter(p=>(!cat||p.category===cat)&&(!q||t.split(/\s+/).some(w=>w&&(p.title+' '+p.category).toLowerCase().includes(w))))
      .sort((a,b)=>sort==='name'?a.title.localeCompare(b.title):a.category.localeCompare(b.category)||a.title.localeCompare(b.title))},[q,cat,sort])
  return <main className="wrap page"><h1>Services & Catalogue</h1>
    <div className="filters"><div><label htmlFor="s1">Search</label><input id="s1" type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="e.g. business card, flex"/></div>
      <div><label htmlFor="s2">Category</label><select id="s2" value={cat} onChange={e=>setCat(e.target.value)}><option value="">All</option>{cats.map(c=><option key={c}>{c}</option>)}</select></div>
      <div><label htmlFor="s3">Sort by</label><select id="s3" value={sort} onChange={e=>setSort(e.target.value)}><option value="name">Name</option><option value="cat">Category</option></select></div></div>
    {!list.length?<p className="empty">No services match “{q}”. Use the form below to tell us what you need.</p>:
    <div className="grid">{list.map(p=><Link key={p.id} to={`/services/${p.id}`} className="pc"><Tile p={p}/><small>{p.category}</small><b>{p.title}</b><span className="red">Request a Quote</span></Link>)}</div>}
    <div className="other-wrap"><OtherEnquiry/></div></main>}

function Product(){
  const {id}=useParams();const p=products.find(x=>x.id===id)
  useSeo(p?`${p.title} Printing | Gajanana Printing & Promotions`:'Not found',p?p.description:'')
  const [qty,setQty]=useState('');const [sel,setSel]=useState({});const [f,setF]=useState({name:'',phone:'',email:''});const [file,setFile]=useState('');const [err,setErr]=useState({});const [sent,setSent]=useState(false)
  if(!p)return <main className="wrap page"><h1>Not found</h1><Link to="/services">Back to services</Link></main>
  const rel=products.filter(x=>x.category===p.category&&x.id!==p.id).slice(0,4)
  const onFile=e=>{const x=e.target.files[0];if(!x)return;if(!/\.(pdf|png|jpe?g|cdr|ai|psd)$/i.test(x.name)||x.size>10*1024*1024){setErr({...err,file:'Use PDF, PNG, JPG, CDR, AI or PSD up to 10 MB.'});e.target.value='';return}setErr({...err,file:''});setFile(x.name)}
  const submit=e=>{e.preventDefault();const n={}
    if(!f.name.trim())n.name='Enter your name.';if(!/^[6-9]\d{9}$/.test(f.phone.replace(/[\s+-]|^91/g,'')))n.phone='Enter a valid 10-digit mobile number.'
    if(f.email&&!/^\S+@\S+\.\S+$/.test(f.email))n.email='Enter a valid email.';if(qty&&!/^[1-9]\d*$/.test(qty.trim()))n.qty='Enter the quantity as a whole number.'
    setErr(n);if(Object.keys(n).length)return
    setSent(true);track('quote');window.open(waUrl(site.whatsapp,buildMessage({product:p,qty:qty.trim(),sel,...f,artwork:file})),'_blank','noopener')}
  return <main className="wrap page"><nav className="crumb" aria-label="Breadcrumb"><Link to="/services">Services</Link> / {p.category}</nav>
    <div className="pgrid"><Tile p={p} cls="big"/><div><h1>{p.title}</h1><p>{p.description}</p><p className="price red">Request a Quote</p>
      <form onSubmit={submit} noValidate className="qf"><h2>Request a quotation</h2>
        {p.options.map((o,i)=><div key={o.key}><label htmlFor={'op'+i}>{o.key}</label><select id={'op'+i} value={sel[o.key]||''} onChange={e=>setSel({...sel,[o.key]:e.target.value})}><option value="">Select</option>{o.choices.map(c=><option key={c.name||c}>{c.name||c}</option>)}</select></div>)}
        <div><label htmlFor="pq">Quantity (optional)</label><input id="pq" inputMode="numeric" value={qty} onChange={e=>setQty(e.target.value)} aria-invalid={!!err.qty}/>{err.qty&&<em className="er">{err.qty}</em>}</div>
        <div><label htmlFor="pn">Your name</label><input id="pn" value={f.name} onChange={e=>setF({...f,name:e.target.value})} aria-invalid={!!err.name}/>{err.name&&<em className="er">{err.name}</em>}</div>
        <div><label htmlFor="pp">Mobile number</label><input id="pp" type="tel" value={f.phone} onChange={e=>setF({...f,phone:e.target.value})} aria-invalid={!!err.phone}/>{err.phone&&<em className="er">{err.phone}</em>}</div>
        <div><label htmlFor="pe">Email (optional)</label><input id="pe" type="email" value={f.email} onChange={e=>setF({...f,email:e.target.value})}/>{err.email&&<em className="er">{err.email}</em>}</div>
        <div><label htmlFor="pf">Artwork / reference (optional)</label><input id="pf" type="file" onChange={onFile}/>{err.file&&<em className="er">{err.file}</em>}</div>
        {file&&<p className="note">Selected: {file}. It is not uploaded — please attach it in WhatsApp.</p>}
        <button className="btn red" type="submit"><WA/>Request quote on WhatsApp</button>
        {sent&&<p className="ok" role="status">WhatsApp should have opened with your message. Your request is sent only when you press Send in WhatsApp.</p>}</form></div></div>
    {!!rel.length&&<><h2 className="mt">Related</h2><div className="grid">{rel.map(r=><Link key={r.id} to={`/services/${r.id}`} className="pc"><Tile p={r}/><b>{r.title}</b></Link>)}</div></>}</main>}

function Work(){useSeo('Our Work | Gajanana Printing & Promotions','Printing and signage work by Gajanana Printing & Promotions.')
  return <main className="wrap page"><h1>Our Work</h1><div className="grid g3">{projects.map(p=><figure key={p.title} className="fig"><Tile p={p} cls="wide"/><figcaption><b>{p.title}</b><span>{p.description}</span></figcaption></figure>)}</div></main>}
function Clients(){useSeo('Clients & Industries | Gajanana Printing & Promotions','Industries we serve across Karnataka.')
  return <main className="wrap page"><h1>Clients</h1><p>We serve businesses and institutions across Karnataka.</p><div className="inds">{site.industries.map(i=><span key={i} className="ind">{i}</span>)}</div>
  {clients.length>0&&<div className="grid mt">{clients.map(c=><div key={c.name} className="pc"><b>{c.name}</b><small>{c.industry}</small></div>)}</div>}</main>}
function About(){useSeo('About Us | Gajanana Printing & Promotions','Printing, signage and promotional solutions across Karnataka.')
  return <main className="wrap page narrow"><h1>About Us</h1><p>{site.hero.text}</p><p>Our services include business stationery, marketing print, large-format signage, labels and stickers, specialty printing, photo and document printing, and advertising support.</p><Link className="btn red" to="/contact">Get a Quote</Link></main>}
function Privacy(){useSeo('Privacy Policy | Gajanana Printing & Promotions','How this website handles your information.')
  return <main className="wrap page narrow"><h1>Privacy Policy</h1>
  <p>This website has no customer accounts. We do not keep the details you type into forms on this website.</p>
  <h2>Enquiries</h2><p>When you send an enquiry, your browser prepares a WhatsApp message with the details you entered (such as name, phone, product or service). It is sent only when you press Send in WhatsApp, which handles it under its own privacy policy. For the “other service” form, a copy of the form is also emailed to our team through the FormSubmit service so we can reply. We use your details only to respond to your enquiry.</p>
  <h2>Files</h2><p>Artwork files you select on a form are not uploaded to this website. Please attach them yourself in WhatsApp.</p>
  <h2>Visit counts</h2><p>To understand how many people find our website, we keep anonymous counts of page views and button clicks (for example WhatsApp or call buttons). These counts contain no names, no IP addresses and no cookies, and cannot identify you. We do not use advertising cookies.</p>
  <h2>Contact</h2><p>Call or WhatsApp {site.phoneDisplay}, or email <Mail>{site.email}</Mail>.</p></main>}
function Terms(){useSeo('Terms & Conditions | Gajanana Printing & Promotions','Terms for quotations and orders.')
  return <main className="wrap page narrow"><h1>Terms & Conditions</h1><ul>
  <li>Prices are provided as a quotation on request. An order is confirmed only after you accept our quotation.</li>
  <li>Please check spelling, details and artwork before approving a proof. Colours on screen can differ slightly from the printed result.</li>
  <li>You are responsible for having the right to use any text, logos and images you supply for printing.</li><li>Delivery time and charges are confirmed for each order.</li></ul></main>}
function Contact(){useSeo('Contact | Gajanana Printing & Promotions','Call or WhatsApp Gajanana Printing & Promotions for a quotation.')
  return <main className="wrap page"><h1>Contact</h1><div className="cgrid"><div className="cinfo">
    <p><b>Phone / WhatsApp</b><br/><Tel>{site.phoneDisplay}</Tel></p><p><b>Email</b><br/><Mail>{site.email}</Mail></p>
    {site.address&&<p><b>Address</b><br/>{site.address}</p>}{site.hours&&<p><b>Hours</b><br/>{site.hours}</p>}<p><b>Service area</b><br/>{site.serviceArea}</p>
    <div className="cta"><WaBtn cls="btn wa" msg="">Chat on WhatsApp</WaBtn><Tel className="btn ghost">Call now</Tel></div>
    <div className="cta"><Ext href={site.social.instagram} t="instagram" className="btn ghost"><IG/>Instagram</Ext><Ext href={site.social.justdial} t="justdial" className="btn ghost">Find us on JustDial</Ext>{site.mapUrl&&<Ext href={site.mapUrl} className="btn ghost">Google Maps</Ext>}</div></div>
    <OtherEnquiry title="Send us your requirement"/></div></main>}

function Tracker(){const l=useLocation();useEffect(()=>{trackView(l.pathname);window.scrollTo(0,0)},[l.pathname]);return null}
export default function App(){const [wa,setWa]=useState(false)
  return <WaCtx.Provider value={()=>setWa(true)}><a className="skip" href="#main">Skip to content</a><Tracker/><Header/><div id="main"><Routes>
  <Route path="/" element={<Home/>}/><Route path="/services" element={<Services/>}/><Route path="/services/:id" element={<Product/>}/>
  <Route path="/work" element={<Work/>}/><Route path="/clients" element={<Clients/>}/><Route path="/about" element={<About/>}/>
  <Route path="/privacy" element={<Privacy/>}/><Route path="/terms" element={<Terms/>}/><Route path="/contact" element={<Contact/>}/><Route path="/dashboard" element={<Dashboard/>}/>
  <Route path="*" element={<main className="wrap page"><h1>Page not found</h1><Link to="/">Home</Link></main>}/></Routes></div><Footer/>
  <button className="fab" onClick={()=>setWa(true)} aria-label="Chat on WhatsApp"><WA s={28}/></button><WaModal open={wa} onClose={()=>setWa(false)}/></WaCtx.Provider>}
