import {useEffect} from 'react'
const set=(sel,mk,attr,val)=>{let e=document.head.querySelector(sel);if(!e){e=document.createElement(mk);document.head.appendChild(e)};return e}
export function useSeo(title,desc,jsonLd){
  useEffect(()=>{
    document.title=title
    const put=(sel,tag,attrs)=>{let e=document.head.querySelector(sel);if(!e){e=document.createElement(tag);document.head.appendChild(e)};Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v))}
    put('meta[name=description]','meta',{name:'description',content:desc})
    put('meta[property="og:title"]','meta',{property:'og:title',content:title})
    put('meta[property="og:description"]','meta',{property:'og:description',content:desc})
    put('link[rel=canonical]','link',{rel:'canonical',href:location.origin+location.pathname})
    let s=document.getElementById('ld');if(s)s.remove()
    if(jsonLd){s=document.createElement('script');s.id='ld';s.type='application/ld+json';s.textContent=JSON.stringify(jsonLd);document.head.appendChild(s)}
  },[title,desc])
}
