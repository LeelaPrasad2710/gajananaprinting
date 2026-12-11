import site from '../data/site.json'
// Sends a copy of the enquiry to the owner's email through FormSubmit (free, no backend of our own).
export async function sendEmail(fields){
  try{const r=await fetch(`https://formsubmit.co/ajax/${site.email}`,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
    body:JSON.stringify({_subject:'New website enquiry: '+(fields.service||'Other service'),_template:'table',_captcha:'false',...fields})})
    const j=await r.json();return r.ok&&String(j.success)==='true'}catch{return false}}
