import {useState,useMemo,useEffect,useRef,createContext,useContext} from 'react'
import {Routes,Route,Link,NavLink,useParams,useLocation,useNavigationType,useNavigate,useSearchParams} from 'react-router-dom'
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
import Quote,{QuoteProvider,useQuote} from './Quote.jsx'
import {searchProducts,validQty} from './utils/catalog'
import packages from './data/packages.json'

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

function Tile({p,cls='',src,eager=false}){const [bad,setBad]=useState(false);const u=src||(p.image&&img(p.image));useEffect(()=>setBad(false),[u])
  return u&&!bad?<img className={'tile '+cls} src={u} alt={p.title} loading={eager?"eager":"lazy"} decoding="async" width="1200" height="800" onError={()=>setBad(true)}/>:<div className={'tile '+cls} style={{'--h':hue(p.title)}} role="img" aria-label={p.title}><span>{p.title}</span></div>}

function WaModal({open,onClose}){
  const [msg,setMsg]=useState(site.waOptions[0].msg)
  useEffect(()=>{if(open!==false)setMsg(typeof open==='string'?open:site.waOptions[0].msg)},[open])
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
  const [open,setOpen]=useState(false);const loc=useLocation();const {items}=useQuote()
  useEffect(()=>setOpen(false),[loc.pathname])
  return <header className="hdr"><div className="wrap hdr-in">
    <Link to="/" className="logo" aria-label="Gajanana Printing & Promotions home"><img className="logo-img" src={img('logo.png')} alt="Gajanana Printing & Promotions"/></Link>
    <button className="burger" aria-expanded={open} aria-controls="nav" onClick={()=>setOpen(!open)}>{open?'Close':'Menu'}</button>
    <nav id="nav" className={open?'open':''} aria-label="Main">
      <NavLink to="/" end>Home</NavLink>
      <div className="dd"><NavLink to="/services">Services ▾</NavLink><div className="dd-m">{cats.map(c=><Link key={c} to={`/services?cat=${encodeURIComponent(c)}`}>{c}</Link>)}</div></div>
      <NavLink to="/packages">Packages</NavLink><NavLink to="/work">Our Work</NavLink><NavLink to="/about">About</NavLink><NavLink to="/contact">Contact</NavLink>
      <Tel className="tel"><WA/>{site.phoneDisplay}</Tel>
      <Link className="btn red sm basket-nav" to="/quote">Quote basket <span>{items.length}</span></Link>
    </nav></div></header>}

const SOC=[['facebook','f'],['instagram',null],['youtube','▶'],['linkedin','in'],['justdial','JD']]
function Footer(){const soc=SOC.filter(([k])=>site.social?.[k])
  return <footer>
  <div className="band"><div className="wrap band-in"><div className="band-b"><strong className="gold">{site.name}</strong><span>{site.tagline}</span><em>Quality Print. Lasting Impact.</em></div>
    <ul><li>Premium Quality Printing</li><li>On-Time Delivery</li><li>Pan-Karnataka Service</li></ul>
    <WaBtn cls="btn gold" >Chat on WhatsApp · {site.phoneDisplay}</WaBtn></div></div>
  <div className="wrap fgrid">
    <div><h4>Quick Links</h4><Link to="/">Home</Link><Link to="/services">Services</Link><Link to="/packages">Business Packages</Link><Link to="/work">Our Work</Link><Link to="/clients">Clients</Link><Link to="/about">About Us</Link><Link to="/contact">Contact</Link></div>
    <div><h4>Our Services</h4>{cats.map(c=><Link key={c} to={`/services?cat=${encodeURIComponent(c)}`}>{c}</Link>)}</div>
    <div><h4>Contact Us</h4><Tel>{site.phoneDisplay}</Tel><Mail>{site.email}</Mail>{site.address&&<span>{site.address}</span>}{site.hours&&<span>Hours: {site.hours}</span>}<span>{site.serviceArea}</span>{site.mapUrl&&<Ext href={site.mapUrl}>View on Google Maps</Ext>}</div>
    <div><h4>Follow Us</h4><div className="soc">{soc.map(([k,l])=><Ext key={k} href={site.social[k]} t={k==='instagram'||k==='justdial'?k:undefined} aria-label={k==='justdial'?'JustDial':k}>{k==='instagram'?<IG/>:l}</Ext>)}</div>
      <p className="fsm">Offers & updates, straight on WhatsApp.</p><WaBtn cls="btn gold sm" msg="Hello, please share your latest offers and updates.">Get offers on WhatsApp</WaBtn></div>
  </div><div className="wrap copy"><span>© {new Date().getFullYear()} Gajanana Printing & Promotions. All rights reserved.</span><span className="legal"><Link to="/privacy">Privacy Policy</Link><Link to="/terms">Terms & Conditions</Link><a href="/sitemap.xml">Sitemap</a></span></div></footer>}

const ld={'@context':'https://schema.org','@type':'LocalBusiness',name:'Gajanana Printing & Promotions',telephone:'+'+site.whatsapp,email:site.email,areaServed:'Karnataka, India',description:site.hero.text,
  ...(site.address&&{address:{'@type':'PostalAddress',streetAddress:site.address,addressCountry:'IN'}}),...(site.hours&&{openingHours:site.hours}),...(site.mapUrl&&{hasMap:site.mapUrl}),
  sameAs:Object.values(site.social||{}).filter(Boolean)}

const divisions=[
 {title:'Printing & signage',image:'svc-flex-printing.jpg',description:'Stationery, banners, packaging labels and more.',cat:'Business stationery'},
 {title:'Outdoor advertising',image:'svc-bicycle-advertising.jpg',description:'Local campaigns, transit media and outdoor visibility.',cat:'Outdoor & local marketing'},
 {title:'Digital marketing',image:'svc-social-media-marketing.jpg',description:'Social media, digital campaigns and customer outreach.',cat:'Digital marketing'}
]
function ServiceCard({p}){return <article className="service-card"><Link to={'/services/'+p.id} className="pc"><Tile p={p}/><small>{p.category}</small><b>{p.title}</b><span className="card-link">Explore & request quote →</span></Link></article>}
function PackagesGrid(){const {add}=useQuote();const navigate=useNavigate();return <div className="package-grid">{packages.map(p=><article className="package-card" key={p.id}><Tile p={p}/><div className="package-body"><h3>{p.title}</h3><p>{p.description}</p><ul>{p.services.map(id=><li key={id}>{products.find(x=>x.id===id)?.title}</li>)}</ul><button className="btn ghost" onClick={()=>{add(p.services.filter(id=>products.some(x=>x.id===id)).map(id=>({id,title:products.find(x=>x.id===id).title,qty:'',sel:{},details:'Package: '+p.title})));navigate('/quote')}}>Build this quote →</button></div></article>)}</div>}
function Packages(){useSeo('Business printing & promotion packages | Gajanana','Build a custom quotation for business printing, restaurants, corporate needs and outdoor advertising.');return <main className="wrap page"><h1>Business packages</h1><p className="lead">Choose a collection of services and customize your request. All prices are quoted individually.</p><PackagesGrid/></main>}
function Home(){
 useSeo('Printing, Outdoor Advertising & Digital Marketing in Bengaluru | Gajanana',site.hero.text,ld)
 const pop=[...new Set([...site.popular,'banners'])].map(id=>products.find(p=>p.id===id)).filter(Boolean)
 return <main>
 <section className="hero"><div className="wrap hero-in"><div className="hero-t"><p className="eyebrow">{site.hero.eyebrow}</p><h1>{site.hero.title}</h1><p className="lead">{site.hero.text}</p><div className="cta"><Link className="btn red" to="/services">Explore services →</Link><WaBtn>Chat on WhatsApp</WaBtn></div><div className="hero-stats"><span><b>{products.length}</b> Services</span><span><b>{cats.length}</b> Categories</span><span><b>Karnataka</b> Service area</span></div></div><div className="hero-photo"><img src={img('hero.jpg')} alt="Commercial colour printing press" width="1600" height="900" fetchpriority="high"/><div className="hero-caption">Commercial printing · Brand promotion · Advertising</div></div></div></section>
 <section className="awards-section wrap section">
  <div className="awards-heading">
    <h2>Awards & Recognition</h2>
    <p>Proudly recognized by Justdial in 2026.</p>
  </div>

  <div className="awards-grid">
    {[
      {
        title: "Trusted Business",
        image: "award-justdial-trusted-business-2026.jpg"
      },
      {
        title: "Users' Choice 2026",
        image: "award-justdial-users-choice-2026.jpg"
      }
    ].map(award => (
      <article className="award-card" key={award.title}>
        <a
          href={img(award.image)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <img
            src={img(award.image)}
            alt={`Justdial ${award.title} recognition`}
            loading="lazy"
          />
        </a>

        <div className="award-content">
          <h3>{award.title}</h3>
          <p>Justdial · 2026</p>
        </div>
      </article>
    ))}
  </div>

  <div className="awards-footer">
    <a
      href={site.social.justdial}
      target="_blank"
      rel="noopener noreferrer"
      className="btn ghost"
    >
      View our Justdial profile →
    </a>
  </div>
</section>
 <section className="wrap section"><div className="section-header"><div><h2>Solutions for every business</h2><p className="muted">Find the right way to reach your customers.</p></div><Link to="/services" className="text-link">All services →</Link></div><div className="division-grid">{divisions.map(d=><Link className="division" key={d.title} to={d.title==='Printing & signage'?'/services':('/services?cat='+encodeURIComponent(d.cat))}><Tile p={d}/><div><h3>{d.title}</h3><p>{d.description}</p><span>Explore services →</span></div></Link>)}</div></section>
 <section className="categories"><div className="wrap section"><div className="section-header"><h2>Browse by category</h2></div><div className="category-grid">{cats.map(c=><Link to={'/services?cat='+encodeURIComponent(c)} key={c}><span>{c}</span><small>{products.filter(p=>p.category===c).length} services →</small></Link>)}</div></div></section>
 <section className="wrap section"><div className="section-header"><h2>Popular products</h2><Link to="/services" className="text-link">View catalogue →</Link></div><div className="popular-grid">{pop.map(p=><ServiceCard p={p} key={p.id}/>)}</div></section>
 <section className="package-section"><div className="wrap section"><div className="section-header"><div><h2>Business packages</h2><p className="muted">Combine services into a single custom quotation.</p></div><Link to="/packages" className="text-link">View packages →</Link></div><PackagesGrid/></div></section>
 <section className="wrap section"><div className="section-header"><div><h2>Project & design showcase</h2><p className="muted">Examples of printing and signage possibilities.</p></div><Link to="/work" className="text-link">Explore showcase →</Link></div><div className="division-grid">{projects.map(p=><figure className="fig" key={p.title}><Tile p={p}/><figcaption><b>{p.title}</b><span>{p.description}</span></figcaption></figure>)}</div></section>
 <section className="wrap section"><div className="section-header"><h2>Industries we serve</h2><Link to="/clients" className="text-link">Learn more →</Link></div><div className="inds">{site.industries.map(i=><span key={i} className="ind">{i}</span>)}</div></section>
 <section className="wrap section"><div className="contact-band"><div><h2>Have a project in mind?</h2><p>Tell us what you need. We'll prepare a quotation for your requirements.</p></div><Link className="btn gold" to="/contact">Get a quote →</Link></div></section></main>
}
function OtherEnquiry({title='Need something that is not in our list?'}){
  const [f,setF]=useState({name:'',phone:'',email:'',service:'',details:'',_honey:''});const [er,setEr]=useState({});const [st,setSt]=useState('')
  const set=k=>e=>setF({...f,[k]:e.target.value})
  const submit=async e=>{e.preventDefault();const n={}
    if(!f.name.trim())n.name='Enter your name.';if(!/^[6-9]\d{9}$/.test(f.phone.replace(/[^0-9]/g,'').replace(/^91(?=\d{10}$)/,'')))n.phone='Enter a valid 10-digit mobile number.'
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
 useSeo('Printing & Advertising Services in Bengaluru | Gajanana','Explore 62 printing, outdoor advertising and digital marketing services across Karnataka.')
 const [q,setQ]=useState('');const [params,setParams]=useSearchParams();const cat=params.get('cat')||'';const [sort,setSort]=useState('relevance')
 const list=useMemo(()=>searchProducts(products,q,cat,sort,site.synonyms),[q,cat,sort])
 return <main className="wrap page"><div className="catalog-heading"><h1>Services & catalogue</h1><p className="lead">Find the right service, configure your requirements and request a quote.</p>{site.catalogueUrl&&<Ext href={site.catalogueUrl} className="btn ghost">Download catalogue</Ext>}</div>
 <div className="filters"><div><label htmlFor="s1">Search services</label><input id="s1" type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="e.g. business card, flex"/></div><div><label htmlFor="s2">Category</label><select id="s2" value={cat} onChange={e=>setParams(e.target.value?{cat:e.target.value}:{},{replace:true})}><option value="">All categories</option>{cats.map(c=><option key={c}>{c}</option>)}</select></div><div><label htmlFor="s3">Sort by</label><select id="s3" value={sort} onChange={e=>setSort(e.target.value)}><option value="relevance">Relevance</option><option value="name">Name A–Z</option><option value="category">Category</option></select></div></div>
 <div className="results-row"><p role="status">{list.length} service{list.length!==1?'s':''} found</p>{(cat||q)&&<button className="linkb" onClick={()=>{setQ('');setParams({})}}>Clear filters</button>}</div>
 {list.length?<div className="grid">{list.map(p=><ServiceCard key={p.id} p={p}/>)}</div>:<div className="empty"><h2>No matching services</h2><p>Try another keyword or tell us what you need below.</p></div>}<div className="other-wrap"><OtherEnquiry/></div></main>
}
function Product(){const {id}=useParams();const p=products.find(x=>x.id===id);return <ProductDetails key={id} p={p}/>}
function ProductDetails({p}){
 useSeo(p? p.title+' in Bengaluru | Gajanana':'Service not found',p?.description||'Find printing and advertising services.',p&&{'@context':'https://schema.org','@type':'Service',name:p.title,description:p.description,provider:{'@type':'Organization',name:'Gajanana Printing & Promotions'},areaServed:'Karnataka, India',image:site.baseUrl+img(p.image)},{image:p?.image,noindex:!p})
 const {add,items}=useQuote();const navigate=useNavigate();const [qty,setQty]=useState('');const [sel,setSel]=useState({});const [details,setDetails]=useState('');const [artwork,setArtwork]=useState('');const [err,setErr]=useState('');const [fileError,setFileError]=useState('');const [added,setAdded]=useState(false)
 if(!p)return <main className="wrap page"><h1>Service not found</h1><Link to="/services">Back to services</Link></main>
 const rel=products.filter(x=>x.category===p.category&&x.id!==p.id).slice(0,4)
 const submit=(e,go)=>{e.preventDefault();if(!validQty(qty)){setErr('Enter a positive whole number or leave quantity blank.');return}if(fileError)return;setErr('');add([{id:p.id,title:p.title,qty:qty.trim(),sel,details,artwork}]);setAdded(true);if(go)navigate('/quote')}
 return <main className="wrap page"><nav className="crumb" aria-label="Breadcrumb"><Link to="/services">Services</Link> / <Link to={'/services?cat='+encodeURIComponent(p.category)}>{p.category}</Link></nav><div className="pgrid"><div className="product-visual"><Tile p={p} cls="big" eager/><div className="product-note"><h3>Made to your requirements</h3><p>Tell us the size, materials, quantity, location and deadline. Our team will confirm availability, turnaround and pricing.</p><WaBtn msg={'Hello Gajanana, I would like to discuss '+p.title+'.'}>Discuss on WhatsApp</WaBtn></div></div>
 <div><p className="product-category">{p.category}</p><h1>{p.title}</h1><p className="lead">{p.description}</p><form className="qf" onSubmit={e=>submit(e,false)}><h2>Customize your quotation</h2><p className="muted">Select what you know. Leave anything uncertain for our team to confirm.</p><div className="f2">{p.options.map((o,i)=><div key={o.key}><label htmlFor={'op'+i}>{o.key}</label><select id={'op'+i} value={sel[o.key]||''} onChange={e=>{setSel({...sel,[o.key]:e.target.value});setAdded(false)}}><option value="">Please advise</option>{o.choices.map(c=><option key={c.name||c}>{c.name||c}</option>)}</select></div>)}</div><label>Quantity / units (optional)<input inputMode="numeric" value={qty} onChange={e=>{setQty(e.target.value);setAdded(false)}} placeholder="e.g. 500"/></label><label>Requirements, size, location or deadline<textarea rows="3" value={details} onChange={e=>{setDetails(e.target.value);setAdded(false)}} placeholder="Tell us more about your project"/></label><label>Artwork / reference (optional)<input type="file" accept=".jpg,.jpeg,.png,.pdf,.cdr,.ai,.psd" onChange={e=>{const f=e.target.files[0];setArtwork('');setFileError('');if(f){if(f.size>10485760||!/\.(jpg|jpeg|png|pdf|cdr|ai|psd)$/i.test(f.name)){setFileError('Choose a supported file up to 10 MB.');e.target.value=''}else setArtwork(f.name)}}}/></label><p className="note">Files are not uploaded. Attach artwork yourself in WhatsApp.</p>{fileError&&<p className="er" role="alert">{fileError}</p>}{err&&<p className="er" role="alert">{err}</p>}<button className="btn red" type="submit">Add to quote basket</button><button className="btn ghost" type="button" onClick={e=>submit(e,true)}>Request quotation now →</button>{added&&<p role="status" className="ok">Added to basket. <Link to="/quote">View {items.length} item(s)</Link></p>}</form></div></div>{!!rel.length&&<section className="section"><h2>Related services</h2><div className="popular-grid">{rel.map(p=><ServiceCard key={p.id} p={p}/>)}</div></section>}</main>
}
function Work(){useSeo('Project Showcase | Gajanana Printing & Promotions','Illustrative printing and signage examples.')
  return <main className="wrap page"><h1>Project & design showcase</h1><p className="lead">Illustrative examples of services and design possibilities. Ask us for relevant completed-project references.</p><div className="grid g3">{projects.map(p=><figure key={p.title} className="fig"><Tile p={p} cls="wide"/><figcaption><b>{p.title}</b><span>{p.description}</span></figcaption></figure>)}</div></main>}
function Clients(){useSeo('Clients & Industries | Gajanana Printing & Promotions','Industries we serve across Karnataka.')
  return <main className="wrap page"><h1>Industries we serve</h1><p>We serve businesses and institutions across Karnataka.</p><div className="inds">{site.industries.map(i=><span key={i} className="ind">{i}</span>)}</div>
  {clients.length>0&&<div className="grid mt">{clients.map(c=><div key={c.name} className="pc"><b>{c.name}</b><small>{c.industry}</small></div>)}</div>}</main>}
function About(){useSeo('About Us | Gajanana Printing & Promotions','Printing, signage and promotional solutions across Karnataka.')
  return <main className="wrap page narrow"><h1>About Us</h1><p>{site.hero.text}</p><p>Our services include business stationery, marketing print, large-format signage, labels and stickers, specialty printing, photo and document printing, and advertising support.</p><Link className="btn red" to="/contact">Get a Quote</Link></main>}
function Privacy(){useSeo('Privacy Policy | Gajanana Printing & Promotions','How this website handles your information.')
  return <main className="wrap page narrow"><h1>Privacy Policy</h1>
  <p>This website has no customer accounts. Quotation basket items and specifications are saved locally on your device; your contact form details are not stored in the basket. Remove basket items to clear their saved specifications.</p>
  <h2>Enquiries</h2><p>When you send an enquiry, your browser prepares a WhatsApp message with the details you entered (such as name, phone, product or service). It is sent only when you press Send in WhatsApp, which handles it under its own privacy policy. For the “other service” form, a copy of the form is also emailed to our team through the FormSubmit service so we can reply. We use your details only to respond to your enquiry.</p>
  <h2>Files</h2><p>Artwork files you select on a form are not uploaded to this website. Please attach them yourself in WhatsApp.</p>
  <h2>Visit counts</h2><p>Anonymous page-view and click counters are disabled by default. If enabled, they record aggregate page paths and event types only. We do not use advertising cookies.</p>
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

const scrollPositions=new Map()
function Tracker(){const l=useLocation();const type=useNavigationType();useEffect(()=>{trackView(l.pathname)},[l.pathname]);useEffect(()=>{const old=history.scrollRestoration;history.scrollRestoration='manual';return()=>{history.scrollRestoration=old}},[]);useEffect(()=>{const y=type==='POP'?(scrollPositions.get(l.key)||0):0;window.scrollTo({top:y,behavior:'instant'});const save=()=>scrollPositions.set(l.key,window.scrollY);window.addEventListener('scroll',save,{passive:true});return()=>window.removeEventListener('scroll',save)},[l.key,type]);return null}
export default function App(){const [wa,setWa]=useState(false)
 return <QuoteProvider><WaCtx.Provider value={msg=>setWa(msg||true)}><a className="skip" href="#main">Skip to content</a><Tracker/><Header/><div id="main"><Routes>
 <Route path="/" element={<Home/>}/><Route path="/services" element={<Services/>}/><Route path="/services/:id" element={<Product/>}/><Route path="/packages" element={<Packages/>}/><Route path="/quote" element={<Quote/>}/>
 <Route path="/work" element={<Work/>}/><Route path="/clients" element={<Clients/>}/><Route path="/about" element={<About/>}/><Route path="/privacy" element={<Privacy/>}/><Route path="/terms" element={<Terms/>}/><Route path="/contact" element={<Contact/>}/><Route path="/dashboard" element={<Dashboard/>}/>
 <Route path="*" element={<main className="wrap page"><h1>Page not found</h1><Link to="/">Home</Link></main>}/></Routes></div><Footer/><button className="fab" onClick={()=>setWa(true)} aria-label="Chat on WhatsApp"><WA s={28}/></button><WaModal open={wa} onClose={()=>setWa(false)}/></WaCtx.Provider></QuoteProvider>}
