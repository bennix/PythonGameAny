import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import worker from '../api/index.js'

test('each teacher sees only their roster, test stays separate',async()=>{
  const db=new DatabaseSync(':memory:')
  db.exec(readFileSync('api/schema.sql','utf8'))
  const DB={
    prepare(query){
      const stmt=db.prepare(query)
      return {bind(...args){
        return {
          run:()=>stmt.run(...args),
          first:()=>stmt.get(...args),
          all:()=>({results:stmt.all(...args)})
        }
      }}
    },
    batch:stmts=>stmts.map(s=>s.run())
  }
  const rooms=[
    {code:'A',term:'T',admin:'admin',students:['A0','A1']},
    {code:'B',term:'T',admin:'admin2',students:['B0']}
  ]
  const env={DB,CLASSROOMS:JSON.stringify(rooms),ADMIN_KEY:'first',ADMIN2_KEY:'second'}
  const post=(path,body,token='')=>worker.fetch(new Request('https://example.org/'+path,{
    method:'POST',body:JSON.stringify(body),headers:{Authorization:'Bearer '+token}
  }),env)
  const login=(id,password)=>post('login',{id,password})
  for(const [id,pw] of [['admin','second'],['admin2','first'],['admin2',''],['unknown','']]){
    assert.equal((await login(id,pw)).status,401)
  }
  for(const [id,event,code] of [['a0','1-read','A'],['B0','3-code','B'],['test','5-game',undefined]]){
    const user=await (await login(id)).json()
    assert.equal(user.classroom?.code,code)
    assert.equal(user.classroom?.students,undefined)
    assert.equal(user.rows,undefined)
    const progress=await (await post('earn',{event,id:'admin2',class_id:'T/B'},user.token)).json()
    assert.deepEqual(progress.events,[event])
    assert.equal(progress.rows,undefined)
  }
  const a=await (await login('admin','first')).json()
  const b=await (await login('ADMIN2','second')).json()
  assert.deepEqual(a.rows.map(x=>x.id),['A0','A1'])
  assert.deepEqual(b.rows.map(x=>x.id),['B0'])
  assert.deepEqual(a.rows.map(x=>x.events),[['1-read'],[]])
  assert.deepEqual(b.rows[0].events,['3-code'])
  const spoof=await (await post('me',{id:'admin',class_id:'T/A'},b.token)).json()
  assert.deepEqual(spoof.rows,b.rows)
  assert.equal((await post('earn',{event:'2-game'},b.token)).status,400)
  await post('logout',{},b.token)
  assert.equal((await post('me',{},b.token)).status,401)
  db.close()
})
