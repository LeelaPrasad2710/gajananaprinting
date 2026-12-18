import {timingSafeEqual} from 'node:crypto'
import {configured,pipeline,ist} from './_redis.js'
const same=(a,b)=>{const x=Buffer.from(String(a)),y=Buffer.from(String(b));return x.length===y.length&&timingSafeEqual(x,y)}
export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store')
  const key=process.env.DASHBOARD_KEY
  if(!key)return res.status(503).json({error:'no_key',message:'DASHBOARD_KEY is not set in Vercel.'})
  if(!same(req.headers['x-dashboard-key']||'',key))return res.status(401).json({error:'unauthorized',message:'Wrong dashboard key.'})
  if(process.env.ENABLE_LEGACY_ANALYTICS!=='true'||!configured)return res.status(503).json({error:'no_store',message:'Counter storage (Upstash Redis) is not connected yet.'})
  const n=Math.min(90,Math.max(1,parseInt(req.query.days)||30)),dates=[]
  for(let i=n-1;i>=0;i--)dates.push(ist(new Date(Date.now()-i*864e5)).date)
  try{const r=await pipeline(dates.map(d=>['HGETALL','d:'+d]))
    const days=dates.map((date,i)=>{const a=r[i].result||[],data={};for(let j=0;j<a.length;j+=2)data[a[j]]=+a[j+1];return{date,data}})
    res.status(200).json({days})}catch{res.status(502).json({error:'store_error',message:'Could not read the counters.'})}}
