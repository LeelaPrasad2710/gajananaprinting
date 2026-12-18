import {createContext,useContext,useState,useEffect} from 'react'
import {Link} from 'react-router-dom'
import {quoteMessage,readBasket,validQty} from './utils/catalog'
import {waUrl} from './utils/whatsapp'
import {useSeo} from './utils/useSeo'
import {track} from './utils/track'
import site from './data/site.json'
import products from './data/products.json'
export const QuoteContext=createContext(null)
export const useQuote=()=>useContext(QuoteContext)
export function QuoteProvider({children}){
 const [items,setItems]=useState(()=>readBasket(localStorage,products))
 useEffect(()=>{try{localStorage.setItem('gajanana.quote.v2',JSON.stringify(items))}catch{}},[items])
 const add=(entries)=>setItems(prev=>[...prev,...entries.map(x=>({...x,key:crypto.randomUUID?.()||Math.random().toString(36).slice(2)}))])
 const update=(key,patch)=>setItems(prev=>prev.map(x=>x.key===key?{...x,...patch}:x))
 const remove=key=>setItems(prev=>prev.filter(x=>x.key!==key))
 return <QuoteContext.Provider value={{items,add,update,remove}}>{children}</QuoteContext.Provider>
}
export default function Quote(){
 useSeo('Quotation basket | Gajanana Printing & Promotions','Request a combined quotation for printing, advertising and marketing.',null,{noindex:true})
 const {items,update,remove}=useQuote()
 const [customer,setCustomer]=useState({name:'',phone:'',email:'',location:'',notes:''})
 const [status,setStatus]=useState('')
 const [error,setError]=useState('')
 const message=quoteMessage(items,customer)
 const submit=e=>{
  e.preventDefault();setError('')
  const phone=customer.phone.replace(/[^0-9]/g,'').replace(/^91(?=\d{10}$)/,'')
  if(!customer.name.trim()||!/^[6-9]\d{9}$/.test(phone)){setError('Enter your name and a valid Indian mobile number.');return}
  if(items.some(i=>!validQty(i.qty))){setError('Quantities must be positive whole numbers or left blank.');return}
  const url=waUrl(site.whatsapp,message)
  if(url.length>7500){setError('This request is very long. Copy the message below and paste it into WhatsApp, or split the request.');return}
  track('quote');window.open(url,'_blank','noopener,noreferrer');setStatus('Your message is ready. Press Send in WhatsApp to deliver the quotation request.')
 }
 return <main className="wrap page"><div className="section-header"><div><h1>Your quotation basket</h1><p className="muted">Combine your requirements into one WhatsApp enquiry. No payment or account required.</p></div><Link className="btn ghost" to="/services">Continue browsing →</Link></div>
 {!items.length?<div className="empty"><h2>Your basket is empty</h2><p>Choose a service and add it to your quotation.</p><Link className="btn red" to="/services">Explore services</Link></div>:<div className="basket-layout"><div className="basket-items">{items.map(i=>{const p=products.find(p=>p.id===i.id);return <article className="basket-item" key={i.key}><img src={'/images/'+p.image} alt={i.title} loading="lazy"/><div><Link className="basket-title" to={'/services/'+i.id}>{i.title}</Link><label>Quantity / units (optional)<input value={i.qty||''} inputMode="numeric" onChange={e=>update(i.key,{qty:e.target.value})}/></label>{p.options.map(o=><label key={o.key}>{o.key}<select value={i.sel?.[o.key]||''} onChange={e=>update(i.key,{sel:{...i.sel,[o.key]:e.target.value}})}><option value="">Please advise</option>{o.choices.map(c=><option key={c.name||c}>{c.name||c}</option>)}</select></label>)}<label>Requirements<textarea rows="2" value={i.details||''} onChange={e=>update(i.key,{details:e.target.value})}/></label>{i.artwork&&<p className="note">Attach {i.artwork} in WhatsApp.</p>}<button type="button" className="linkb red" onClick={()=>remove(i.key)}>Remove</button></div></article>})}</div>
 <form className="qf basket-summary" onSubmit={submit}><h2>Send your request</h2><p>{items.length} line item{items.length!==1?'s':''} · Pricing confirmed by our team</p>{[['name','Your name','text',true],['phone','Mobile number','tel',true],['email','Email (optional)','email',false],['location','Delivery / campaign location','text',false]].map(([key,label,type,required])=><label key={key}>{label}<input type={type} required={required} value={customer[key]} onChange={e=>setCustomer({...customer,[key]:e.target.value})}/></label>)}<label>Additional notes<textarea rows="3" value={customer.notes} onChange={e=>setCustomer({...customer,notes:e.target.value})}/></label><details><summary>Preview WhatsApp message</summary><pre className="message-preview">{message}</pre></details>{error&&<p className="er" role="alert">{error}</p>}<button className="btn wa">Request quotation on WhatsApp</button><button type="button" className="btn ghost" onClick={async()=>{try{await navigator.clipboard.writeText(message);setStatus('Message copied.')}catch{setStatus('Copy the text from the message preview.')}}}>Copy message</button>{status&&<p className="ok" role="status">{status}</p>}</form></div>}</main>
}
