const url=process.env.KV_REST_API_URL||process.env.UPSTASH_REDIS_REST_URL
const token=process.env.KV_REST_API_TOKEN||process.env.UPSTASH_REDIS_REST_TOKEN
export const configured=!!(url&&token)
export async function pipeline(cmds){
  const r=await fetch(url+'/pipeline',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(cmds)})
  if(!r.ok)throw new Error('store '+r.status);return r.json()}
export function ist(d=new Date()){
  const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'}).formatToParts(d)
  const g=t=>p.find(x=>x.type===t).value;return{date:`${g('year')}-${g('month')}-${g('day')}`,hour:g('hour')}}
