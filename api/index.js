const enc = new TextEncoder()
const hash = async s => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(s))), x=>x.toString(16).padStart(2,'0')).join('')
const forbidden = () => Response.json({error:'账号或密码不正确'}, {status:401})

// Always resolve membership from the private roster, never a client-supplied class.
function member(rooms, login){
  if(login==='test')return {id:'test',role:'demo',scope:'demo',classroom:null}
  for(const {students,...classroom} of rooms){
    const teacher=classroom.admin===login
    const id=teacher?classroom.admin:students.find(s=>s.toLowerCase()===login)
    if(id)return {id,role:teacher?'admin':'student',scope:classroom.term+'/'+classroom.code,classroom,students}
  }
}

async function handle(req, {DB, CLASSROOMS, ADMIN_KEY, ADMIN2_KEY}){
  const sql=(q,...args)=>DB.prepare(q).bind(...args)
  const rooms=JSON.parse(CLASSROOMS)
  const now=Date.now()
  const path=new URL(req.url).pathname
  if(req.method!=='POST')return new Response(null,{status:405})
  const body=await req.json().catch(()=>null)
  if(!body)return forbidden()
  let token=req.headers.get('Authorization')?.replace(/^Bearer /,'')
  let account
  if(path==='/login'){
    const user=String(body.id).trim().toLowerCase()
    account=member(rooms,user)
    const teacher=account?.role==='admin'
    const ip=await hash(req.headers.get('cf-connecting-ip')+'|'+(teacher?user:'class'))
    const limit=teacher?8:90
    const tries=await sql('SELECT n FROM attempts WHERE ip=? AND expiry>?',ip,now).first()
    if(tries?.n>=limit)return Response.json({error:'尝试过多，请稍后再试'},{status:429})
    const password=user==='admin'?ADMIN_KEY:ADMIN2_KEY
    if(!account||(teacher&&(!password||body.password!==password))){
      await sql('INSERT INTO attempts VALUES (?,1,?) ON CONFLICT(ip) DO UPDATE SET n=CASE WHEN expiry>? THEN n+1 ELSE 1 END, expiry=CASE WHEN expiry>? THEN expiry ELSE excluded.expiry END',ip,now+300000,now,now).run()
      return forbidden()
    }
    token=crypto.randomUUID()+crypto.randomUUID()
    await DB.batch([sql('DELETE FROM sessions WHERE expiry<=?',now),sql('DELETE FROM attempts WHERE expiry<=?',now),
      sql('INSERT INTO sessions VALUES (?,?,?)',await hash(token),account.id,now+(teacher?3600000:86400000))])
  }else{
    if(!token)return forbidden()
    const digest=await hash(token)
    const row=await sql('SELECT student FROM sessions WHERE token=? AND expiry>?',digest,now).first()
    if(!row)return forbidden()
    if(path==='/logout'){
      await sql('DELETE FROM sessions WHERE token=?',digest).run()
      return Response.json({})
    }
    account=member(rooms,row.student.toLowerCase())
    if(!account)return forbidden()
    if(path==='/earn'){
      if(account.role==='admin'||!/^([1-9]|1[0-2])-(read|code|game)$/.test(body.event))return new Response(null,{status:400})
      await sql('INSERT OR IGNORE INTO progress VALUES (?,?,?,?)',account.scope,account.id,body.event,now).run()
    }else if(path!=='/me')return new Response(null,{status:404})
  }
  const {id,role,classroom,scope,students}=account
  if(role==='admin'){
    const {results}=await sql('SELECT student,event,earned FROM progress WHERE class_id=? ORDER BY earned',scope).all()
    return Response.json({id,token,role,classroom,rows:students.map(student=>{
      const items=results.filter(x=>x.student===student)
      return {id:student,events:items.map(x=>x.event),last:items.at(-1)?.earned}
    })})
  }
  const {results}=await sql('SELECT event FROM progress WHERE class_id=? AND student=?',scope,id).all()
  return Response.json({id,token,role,classroom,events:results.map(x=>x.event)})
}
export default {
  async fetch(req,env){
    const origin=req.headers.get('origin')||''
    if(origin && origin!=='https://bennix.github.io' && !/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin))return new Response(null,{status:403})
    const r=req.method==='OPTIONS'?new Response(null,{status:204}):await handle(req,env)
    r.headers.set('Access-Control-Allow-Origin',origin||'https://bennix.github.io')
    r.headers.set('Vary','Origin')
    r.headers.set('Access-Control-Allow-Methods','POST, OPTIONS')
    r.headers.set('Access-Control-Allow-Headers','Authorization, Content-Type')
    r.headers.set('Cache-Control','no-store')
    return r
  }
}
