import site from '../data/site.json'
// Anonymous counters only: page path + event type. No cookies, no IP, no personal data is sent or stored.
const live=()=>!['localhost','127.0.0.1'].includes(location.hostname)
export function track(type,path){if(!site.analyticsEnabled||!type||!live())return
  try{const body=JSON.stringify({type,path:path||location.pathname})
    if(navigator.sendBeacon)navigator.sendBeacon('/api/track',new Blob([body],{type:'text/plain'}));else fetch('/api/track',{method:'POST',body,keepalive:true})}catch{}}
export function trackView(path){if(path.startsWith('/dashboard'))return
  try{if(!sessionStorage.getItem('gv')){sessionStorage.setItem('gv','1');track('visit',path)}}catch{}
  track('view',path)}
