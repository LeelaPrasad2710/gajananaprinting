import {useEffect} from 'react'
import site from '../data/site.json'
export function useSeo(title,desc,jsonLd,options={}){
 const schema=jsonLd?JSON.stringify(jsonLd):''
 const image=options.image||'hero.jpg'
 useEffect(()=>{
  document.title=title
  const put=(sel,tag,attrs)=>{let e=document.head.querySelector(sel);if(!e){e=document.createElement(tag);document.head.appendChild(e)};Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v))}
  const url=site.baseUrl+location.pathname
  put('meta[name=description]','meta',{name:'description',content:desc})
  put('meta[name=robots]','meta',{name:'robots',content:options.noindex?'noindex,follow':'index,follow'})
  for(const [k,v] of Object.entries({title,description:desc,url,image:site.baseUrl+'/images/'+image,type:'website'}))put('meta[property="og:'+k+'"]','meta',{property:'og:'+k,content:v})
  put('meta[name="twitter:card"]','meta',{name:'twitter:card',content:'summary_large_image'})
  put('link[rel=canonical]','link',{rel:'canonical',href:url})
  document.getElementById('ld')?.remove()
  if(schema){const s=document.createElement('script');s.id='ld';s.type='application/ld+json';s.textContent=schema;document.head.appendChild(s)}
 },[title,desc,schema,image,options.noindex])
}
