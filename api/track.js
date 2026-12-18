import {configured,pipeline,ist} from './_redis.js'
const TYPES=new Set(['view','visit','whatsapp','call','email','instagram','justdial','quote','enquiry'])
// Stores ONLY anonymous daily counters (no IP, no user agent, no cookies, no personal data).
export default async function handler(req,res){
  if(req.method!=='POST')return res.status(405).end()
  if(/bot|crawl|spider|preview|headless|lighthouse/i.test(req.headers['user-agent']||''))return res.status(204).end()
  if(process.env.ENABLE_LEGACY_ANALYTICS!=='true'||!configured)return res.status(204).end()
  let b=req.body;if(typeof b==='string'){try{b=JSON.parse(b)}catch{return res.status(400).end()}}
  const t=b&&b.type;if(!TYPES.has(t))return res.status(400).end()
  const {date,hour}=ist(),key='d:'+date,cmds=[]
  if(t==='view'){cmds.push(['HINCRBY',key,'views',1],['HINCRBY',key,'h'+hour,1])
    const p=String(b.path||'/').slice(0,60);if(/^\/[\w\-\/]*$/.test(p))cmds.push(['HINCRBY',key,'p:'+p,1])}
  else cmds.push(['HINCRBY',key,t==='visit'?'visits':'c:'+t,1])
  cmds.push(['EXPIRE',key,60*60*24*400])
  try{await pipeline(cmds)}catch{}
  res.status(204).end()}
