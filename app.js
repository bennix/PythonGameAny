import {weeks} from './course.js'
import {starterFiles} from './files.js'
import {play} from './game.js'
let runFiles
const $=s=>document.querySelector(s)
const main=$('main'),dialog=$('dialog')
const icon=(name,size=20)=>`<svg width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="assets/icons.svg#${name}"/></svg>`
const star='<img src="assets/star.svg" alt="" width="24" height="24">'
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const num=n=>String(n).padStart(2,'0')
const link=(url,label,cls='')=>`<a href="#${url}" class="${cls}">${label}</a>`
const button=(action,label,cls='')=>`<button data-act="${action}" class="${cls}">${label}</button>`
const labels={read:'知识学习',code:'编程任务',game:'闯关游戏'}
const parts=Object.keys(labels)
const endpoints=['https://bennix-pyquest.pages.dev','https://python-game-any-api.dr-bennix.workers.dev']
let preferred=endpoints[0]
let user,worker,workerOutput,workerTimer,stopGame,toastTimer,context,loadedExample
let sound=localStorage.sound!=='off'
let view=localStorage.view||'grid'
let events=JSON.parse(localStorage.guest||'[]')
const done=(n,e=events)=>parts.every(p=>e.includes(n+'-'+p))
const count=(e=events)=>weeks.filter((_,i)=>done(i+1,e)).length
const xp=(e=events)=>e.reduce((s,x)=>s+({read:20,code:50,game:30}[x.split('-')[1]]||0),0)
const stars=(n,e=events)=>parts.map(p=>`<span class="${e.includes(n+'-'+p)?'':'empty'}" title="${labels[p]}">${star}</span>`).join('')
const badgeNames=e=>weeks.filter((_,i)=>done(i+1,e)).map(w=>w.badge)
function toast(msg){
  $('#toast').textContent=msg
  clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>$('#toast').textContent='',3300)
}
function beep(win=true){
  if(!sound||!window.AudioContext)return
  context??=new AudioContext()
  context.resume()
  ;(win?[523,659,784]:[294,220]).forEach((hz,i)=>{
    const t=context.currentTime+i*.085,o=context.createOscillator(),g=context.createGain()
    o.type='triangle';o.frequency.value=hz
    g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.001,t+.23)
    o.connect(g).connect(context.destination);o.start(t);o.stop(t+.25)
  })
}
async function request(path,data={}){
  const headers={'Content-Type':'application/json'}
  if(path!=='login'&&sessionStorage.token)headers.Authorization='Bearer '+sessionStorage.token
  const urls=[preferred,...endpoints.filter(url=>url!==preferred)]
  for(const url of urls){
    const controller=new AbortController()
    const timeout=setTimeout(()=>controller.abort(),9000)
    let response,result
    try{
      response=await fetch(url+'/'+path,{method:'POST',headers,body:JSON.stringify(data),signal:controller.signal,redirect:'error'})
      if(response.status>=500)continue
      result=await response.json()
    }catch{
      continue
    }finally{clearTimeout(timeout)}
    // Authentication failures are final. Only a transport or service failure should switch routes.
    preferred=url
    if(!response.ok)throw Error(result.error||'请重新登录')
    return result
  }
  throw Error('两个登录入口均未连接成功，请稍后重试或切换网络。')
}
function setUser(data){
  user=data; sessionStorage.token=data.token
  events=data.events||[]
}
const pending=()=>JSON.parse(localStorage['pending-'+user.id]||'[]')
async function sync(){
  if(!user||user.rows)return
  const current=user
  for(const event of pending()){
    try{
      const d=await request('earn',{event})
      if(current!==user)return
      localStorage['pending-'+user.id]=JSON.stringify(pending().filter(x=>x!==event))
      events=[...new Set([...events,...d.events])]
    }catch{
      toast('进度已暂存本机，联网后请重新登录同步')
      return
    }
  }
}
window.addEventListener('online',sync)
function earn(n,part){
  const event=n+'-'+part
  if(events.includes(event))return
  if(user?.rows)return toast('管理员预览不记录成绩')
  events.push(event)
  if(user){
    localStorage['pending-'+user.id]=JSON.stringify([...new Set([...pending(),event])])
    sync()
  }else localStorage.guest=JSON.stringify(events)
  beep()
  toast(done(n)?'新徽章解锁 · '+weeks[n-1].badge:'获得一颗星！  +'+xp([event])+' XP'+(user?'':' · 访客进度仅保存在本机'))
  header()
  document.querySelectorAll('[data-part]').forEach(el=>el.classList.toggle('earned',events.includes(n+'-'+el.dataset.part)))
}
function modal(html){
  dialog.innerHTML=button('close',icon('x'),'close')+html
  dialog.showModal()
}
function classSummary(){
  const room=user?.classroom
  if(!room)return user?.id==='test'?'<p>体验账号 · 不计入班级统计</p>':''
  return `<div class="class-summary"><strong>${esc(room.title)} · ${esc(room.code)}</strong><span>${esc(room.term)}　管理员 ${esc(room.admin)}${user.rows?'　'+user.rows.length+' 名学生':''}</span></div>`
}
function account(){
  if(user)return modal(`<h2>${esc(user.id)}</h2>${classSummary()}<p>${user.rows?'管理员可查看与导出全班进度。':count()+' 周已通关 · '+xp()+' XP'+(pending().length?' · 有待同步记录':' · 已同步')}</p>${user.rows?link('admin','全班进度','btn'):link('badges','我的成就','btn')} ${button('logout','退出登录','btn light')}`)
  modal(`<img src="assets/cube.svg" width="52" alt=""><h2>登录冒险岛</h2><p>学生输入学号即可登录。管理员请填写账号和密码。</p><form id="login"><label>学号或账号<input name="id" placeholder="学号 / test / admin / admin2" required autocomplete="username" autofocus></label><label>管理员密码<input name="password" type="password" placeholder="学生和 test 无需填写" autocomplete="current-password"></label><p role="alert"></p><button class="btn">登录</button></form><p>体验账号 <b>test</b> 免密码，进度共享，不计入班级。访客记录与账号分开保存。</p>`)
  const f=$('#login'),pw=f.elements.password
  f.oninput=()=>{f.querySelector('p').textContent=''}
  f.onsubmit=async e=>{
    e.preventDefault()
    const submit=f.querySelector('button'),msg=f.querySelector('p')
    const id=f.elements.id.value.trim().toLowerCase()
    const teacher=['admin','admin2'].includes(id)
    if(!id){msg.textContent='请输入学号或账号';return}
    if(teacher&&!pw.value){msg.textContent='请输入管理员密码';pw.focus();return}
    submit.disabled=true;msg.textContent='正在登录…'
    try{
      const res=await request('login',teacher?{id,password:pw.value}:{id})
      if(!dialog.open||!f.isConnected)return
      pw.value='';setUser(res);dialog.close();sync()
      if(res.rows)location.hash='admin'
      else{route();toast(res.classroom?'已进入 '+res.classroom.code+' 班':'已进入体验区')}
    }catch(err){msg.textContent=err.message}
    finally{submit.disabled=false}
  }
}
function header(){
  const page=location.hash.slice(1).split('/')[0]||'home'
  const nav=[['home','map','冒险地图'],['book','book-open','知识手册'],['lab','code-xml','代码实验室'],user?.rows?['admin','trophy','班级进度']:['badges','trophy','我的成就']]
  $('header').innerHTML=`<div class="wrap top">${link('home','<img src="assets/cube.svg" alt="">Py<span>Quest</span>','brand')}<nav>${nav.map(([p,i,t])=>link(p,icon(i)+t,page===p||page==='week'&&p==='home'?'active':'')).join('')}</nav><div class="actions">${button('sound',icon(sound?'volume-2':'volume-x'),'sound')}${link('badges',star+xp()+' XP','xp')}${button('account',icon('flag',17)+(user?(user.rows?esc(user.id):user.id==='test'?'test':'•••'+esc(user.id.slice(-4))):'登录'),'login')}</div></div>`
  $('.sound').setAttribute('aria-label',sound?'关闭音效':'开启音效')
}
function landscape(){
  const cloud=`<svg viewBox="0 0 125 46"><path fill="#fff" d="M0 24h18V12h23V0h43v12h21v13h20v20H0Z"/><path fill="#e2f5ff" d="M0 38h104V26h21v19H0Z"/></svg>`
  const ridge=(base,amp,color,seed)=>Array.from({length:100},(_,x)=>{
    const h=Math.round(base+amp*(Math.sin(x*.21+seed)+Math.sin(x*.54+seed)/2+Math.cos(x*.99)/5)+Math.abs(x-40)*.65)
    return `<rect x="${x*16}" y="${240-h}" width="17" height="${h}" fill="${color}"/>`
  }).join('')
  return `<div class="sky" aria-hidden="true">${[[2,13,10],[40,37,9],[55,6,7],[85,14,14],[27,75,8],[73,47,8]].map(([x,y,w],i)=>`<div class="cloud" style="left:${x}%;top:${y}%;width:${w}%;animation-delay:-${i*4}s">${cloud}</div>`).join('')}<svg class="hills" viewBox="0 0 1600 240" preserveAspectRatio="none">${ridge(95,29,'#a6dcf1',0)+ridge(67,21,'#8bcfe6',2)+ridge(29,15,'#77c9c0',3)}</svg></div>`
}
const nextWeek=()=>weeks.findIndex((_,i)=>!done(i+1))+1||1
function home(){
  const n=nextWeek(),p=parts.find(p=>!events.includes(n+'-'+p))||'read'
  main.innerHTML=`<section class="hero">${landscape()}<div class="wrap scene"><div class="intro"><h1>Python <span>冒险岛</span></h1><p>${user?.classroom?esc(user.classroom.title)+' · '+esc(user.classroom.code):'12 周趣味闯关，从零开始掌握 Python 编程！'}</p>${link('week/'+n+'/'+p,icon('play',21)+(events.length?'继续冒险':'开始冒险'),'btn start')}<div class="progress"><b>学习进度</b><div class="track"><i style="width:${100*events.length/36}%"></i></div><strong>${count()} / 12 周</strong></div></div><button class="island" data-act="fox" aria-label="和小狐狸互动"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/world0.webp"><img src="assets/fox.webp" alt="围着绿围巾的小狐狸站在宝箱旁"></picture><span class="floating">${star}</span><i class="glint"></i><i class="glint two"></i></button></div></section>
  <section class="wrap selection"><div class="row"><h2><span class="flag"></span>冒险关卡</h2><div class="switch">${button('grid',icon('layout-grid',17)+'卡片',view==='grid'?'selected':'')}${button('list',icon('list',18)+'列表',view==='list'?'selected':'')}</div></div>
  <div class="levels ${view}">${weeks.map((w,i)=>`<a class="card" href="#week/${i+1}/read"><div class="cover"><img src="assets/world${i+1}.webp" alt=""><span class="tag">WEEK ${num(i+1)}</span>${done(i+1)?'<span class="won">已通关</span>':''}</div><div class="caption"><h3>${w.title}</h3><p>${w.subtitle}</p><div class="row"><div class="stars">${stars(i+1)}</div><span class="enter">${icon('arrow-right',19)}</span></div></div></a>`).join('')}</div></section>`
}
const back=()=>link('home',icon('chevron-left',17)+'冒险地图','back')
function book(){
  main.innerHTML=`<section class="wrap page">${back()}<h1>知识手册</h1><input id="search" placeholder="搜索知识点、代码或项目，例如 findall" aria-label="搜索知识点"><div id="chapters"></div></section>`
  const update=()=>{
    const q=$('#search').value.trim().toLowerCase()
    $('#chapters').innerHTML=weeks.map((w,i)=>{
      const items=w.lessons.map(([title,text,code,tip],j)=>[w.title,w.subtitle,...w.project.slice(0,1),title,text,code,tip].join(' ').toLowerCase().includes(q)?link('week/'+(i+1)+'/read/'+j,title+icon('chevron-right',16)):'').join('')
      return items?`<div class="panel"><h3>Week ${num(i+1)}　${w.title}</h3><div class="topics">${items}</div></div>`:''
    }).join('')||'<p>没有找到相关内容，换个关键词试试。</p>'
  }
  $('#search').oninput=update;update()
}
function debugDemo(){
  const box=$('#demo')
  const lines=['total = 0','for i in range(1, 4):','    total += i','print(total)']
  const states=[[0,'—','—'],[1,'—',0],[2,1,0],[1,1,1],[2,2,1],[1,2,3],[2,3,3],[1,3,6],[3,3,6],[4,3,6]]
  let step=0,breakAt=2
  function draw(){
    const [line,i,total]=states[step]
    box.innerHTML=`<h3>断点模拟器</h3><p>点击代码行切换红色断点。蓝色高亮表示即将执行的语句。</p>${lines.map((s,k)=>`<button class="debugline ${line===k?'current':''}" data-line="${k}"><span>${breakAt===k?'●':'○'}</span> ${k+1}　${s}</button>`).join('')}<pre>i = ${i}     total = ${total}${line===4?'\n运行结束，输出 6':''}</pre><div class="controls">${button('step','单步执行','btn light')}${button('continue','继续','btn light')}${button('again','重置','back')}</div>`
    for(const b of box.querySelectorAll('.controls .btn'))b.disabled=line===4
  }
  box.onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    if(b.dataset.line!=null)breakAt=breakAt===+b.dataset.line?-1:+b.dataset.line
    if(b.dataset.act==='again')step=0
    if(b.dataset.act==='step')step++
    if(b.dataset.act==='continue'){
      do{step++}while(step<states.length-1&&states[step][0]!==breakAt)
    }
    draw()
  }
  draw()
}
function regexDemo(){
  const box=$('#demo')
  box.innerHTML=`<h3>正则实验台</h3><p>使用 Python 的 re 模块比较三个函数。直接输入模式，省略 r 和引号。</p><label>模式<input id="pattern" spellcheck="false"></label><label>文本<input id="subject" value="货架 A12 B34"></label>${button('compare','比较匹配结果','btn light')}<div id="compareOut" aria-live="polite"></div>`
  $('#pattern').value='([A-Z])(\\d+)'
  box.querySelector('button').onclick=()=>{
    const code=`import re
pattern = input()
text = input()
for name, fn in [("match", re.match), ("search", re.search)]:
    m = fn(pattern, text)
    print(name, "→", m.group() if m else None)
    if m:
        print("  位置", m.span(), "分组", m.groups())
print("findall →", re.findall(pattern, text))`
    run(code,[$('#pattern').value+'\n'+$('#subject').value],null,null,$('#compareOut'))
  }
}

const liveInput=typeof WebAssembly.Suspending==='function'&&typeof WebAssembly.promising==='function'
function inputPanel(data){
  const field=`<textarea id="stdin" aria-label="预填输入" placeholder="每行一个值，按 input() 的顺序填写">${esc(data)}</textarea>`
  if(!liveInput)return `<label>预填输入 · 当前浏览器需要在运行前输入，每行一个值${field}</label>`
  return `<details class="stdin-panel"><summary><span class="closed">运行时逐行输入 · 点击改用预填</span><span class="opened">预填输入 · 收起后改为逐行输入</span></summary>每行对应一次 input()，用完后可以继续输入。${field}</details>`
}
function runWithInput(code){
  const input=$('#stdin')
  const data=input&&(!liveInput||input.closest('details').open)?input.value:null
  run(code,[data],null,null,$('#output'),liveInput)
}
function setupFiles(code,all=false){
  const area=$('#files')
  const names=Object.keys(starterFiles)
  const matching=names.filter(name=>code.includes(name))
  const choices=all?names:matching
  if(!choices.length)return
  const file=matching[0]||names[0]
  area.innerHTML=`<details class="file-panel"><summary>预置文件 · ${all?choices.length+' 个文件':choices.join('、')}<span>查看与修改</span></summary>
    <div class="file-tools"><select aria-label="选择预置文件">${choices.map(name=>`<option>${name}</option>`).join('')}</select>
    ${button('restore-file','还原','back')}${button('save-file',icon('download',15)+'下载','back')}</div>
    <textarea spellcheck="false" aria-label="预置文件内容"></textarea>
    <small>修改后重新运行即可生效。离开页面后恢复原文件。</small></details>`
  const selector=area.querySelector('select'),editor=area.querySelector('textarea')
  selector.value=file
  const show=()=>{editor.value=runFiles[selector.value]}
  selector.onchange=show
  editor.oninput=()=>{runFiles[selector.value]=editor.value}
  area.querySelector('[data-act=restore-file]').onclick=()=>{
    runFiles[selector.value]=starterFiles[selector.value]
    show()
  }
  area.querySelector('[data-act=save-file]').onclick=()=>download(editor.value,selector.value)
  show()
}
function renderResult(output,{out,images,outputs}){
  output.innerHTML=out?`<pre>${esc(out)}</pre>`:''
  if(!out&&!images.length&&!outputs.length)output.innerHTML='<pre>执行完成，没有文字输出。</pre>'
  images.forEach((png,i)=>{
    const src='data:image/png;base64,'+esc(png)
    output.insertAdjacentHTML('beforeend',`<figure><img alt="Python 图表 ${i+1}" src="${src}"><figcaption><a href="${src}" download="chart-${i+1}.png">${icon('download',16)}下载图表 PNG</a></figcaption></figure>`)
  })
  for(const {name,bytes} of outputs){
    const text=/\.(txt|csv|jsonl?|py|md|tsv|log)$/i.test(name)
    const item=document.createElement('div')
    item.className='result-file'
    item.innerHTML=`<div class="row"><b>生成文件 · ${esc(name)}</b>${button('download-file',icon('download',16)+'下载','back')}</div>`
    if(text){
      const contents=new TextDecoder().decode(bytes)
      item.innerHTML+=`<pre>${esc(contents.slice(0,5000))}${contents.length>5000?'…（请下载查看全文）':''}</pre>`
    }
    item.querySelector('button').onclick=()=>download(bytes,name)
    output.append(item)
  }
}

function lesson(n,p,j){
  const w=weeks[n-1]
  main.innerHTML=`<section class="wrap page">${back()}<div class="row title"><h1><small>Week ${num(n)}</small> ${w.title}</h1>${n<12?link('week/'+(n+1)+'/read','下一周'+icon('chevron-right',16),'back'):''}</div>
  <div class="tabs">${parts.map(part=>`<a data-part="${part}" class="${p===part?'on':''} ${events.includes(n+'-'+part)?'earned':''}" href="#week/${n}/${part}">${star}${labels[part]}</a>`).join('')}</div>
  <div id="activity"></div></section>`
  if(p==='game'){
    stopGame=play($('#activity'),n,w,()=>earn(n,'game'),beep)
    return
  }
  if(p==='code')return lab(n,true)
  const [title,body,code,tip,input='']=w.lessons[j]
  const url='week/'+n+'/read/'
  $('#activity').innerHTML=`<div class="study"><aside class="panel">${w.lessons.map(([t],k)=>link(url+k,num(k+1)+'　'+t,k===j?'current':'')).join('')}</aside><article class="panel"><small>知识点 ${j+1} / ${w.lessons.length}</small><h2>${title}</h2>${body.split('|').map(t=>`<p>${esc(t)}</p>`).join('')}<div id="files"></div>${code.includes('input(')?inputPanel(input):''}<div class="sample"><pre>${esc(code)}</pre><div>${button('edit',icon('code-xml',16)+'编辑代码')}${button('sample',icon('play',16)+'运行示例')}</div></div><div id="output" aria-live="polite"></div><p class="tip">${icon('lightbulb')} ${esc(tip)}</p>${n===5&&j===4?button('guess','开始互动猜数字','btn light'):''}
  <div id="demo"></div><div class="row pager">${j?link(url+(j-1),'上一节','back'):'<span></span>'}${j+1<w.lessons.length?link(url+(j+1),'下一节 '+icon('arrow-right',17),'btn'):button('read','完成学习，进入编程任务','btn')}</div></article></div>`
  setupFiles(code)
  $('[data-act=sample]').onclick=()=>runWithInput(code)
  $('[data-act=edit]').onclick=()=>{loadedExample={code,input:$('#stdin')?.value??input,files:runFiles};location.hash='lab/'+n}
  const current=$('aside .current')
  if(current)current.parentNode.scrollLeft=Math.max(0,current.offsetLeft-current.parentNode.offsetLeft-12)
  if(n===4&&j===2)debugDemo()
  if(n===8&&j>=7&&j<=10)regexDemo()
  const finish=$('[data-act=read]')
  if(finish)finish.onclick=()=>{earn(n,'read');location.hash='week/'+n+'/code'}
}
function stop(){
  if(workerOutput?.querySelector('[data-act=stop]'))workerOutput.textContent='已停止'
  workerOutput=null
  worker?.terminate();worker=null
  clearTimeout(workerTimer)
}
function run(code,cases,tests,n,output=$('#output'),interactive=false){
  stop()
  workerOutput=output
  const busy=msg=>{output.innerHTML=`<p>${esc(msg)} ${button('stop','停止','back')}</p>`}
  busy('正在启动 Python…')
  const finishError=msg=>{stop();output.innerHTML=`<pre class="error">${esc(msg)}</pre>`}
  worker=new Worker('./worker.js')
  worker.onerror=e=>finishError(e.message||'无法加载 Python')
  let lineNumber=0
  const startTimer=()=>{
    clearTimeout(workerTimer)
    workerTimer=setTimeout(()=>finishError('程序运行过久，已停止。检查循环条件后重试。'),15000)
  }
  function ask({prompt,transcript}){
    clearTimeout(workerTimer)
    lineNumber++
    const example=$('#stdin')?.value.split('\n')[lineNumber-1]
    output.innerHTML=`${transcript?'<pre>'+esc(transcript)+'</pre>':''}<form class="python-input">
      <label for="answer">${esc(prompt||'第 '+lineNumber+' 次输入')}</label>
      <div><input id="answer" autocomplete="off" placeholder="${esc(example?'例如 '+example:'请输入内容，回车发送')}">
      <button class="btn" type="submit">发送</button>${button('stop','停止','back')}</div></form>`
    const form=output.querySelector('form'),field=form.querySelector('input')
    form.querySelector('[data-act=stop]').type='button'
    form.onsubmit=e=>{
      e.preventDefault()
      worker.postMessage({line:field.value})
      busy('正在执行 Python…')
      startTimer()
    }
    field.focus({preventScroll:true})
    form.scrollIntoView({block:'nearest'})
  }
  const results=[]
  worker.onmessage=({data:d})=>{
    if('prompt' in d)ask(d)
    else if(d.loading){
      busy(d.loading)
      if(d.running)startTimer()
    }else if(d.error)finishError(d.error)
    else if(!d.done)results.push(d)
    else{
      stop()
      if(!tests)return renderResult(output,results[0])
      const passed=tests.every(([,expected],i)=>results[i].out.trim()===expected)
      output.innerHTML=tests.map(([data,expected],i)=>{
        const value=results[i].out.trim()
        return `<pre class="${value===expected?'ok':'error'}">${value===expected?'✓ 通过':'✗ 再试试'}　输入 ${esc(data||'空行')}　期望 ${esc(expected)}　实际 ${esc(value||'空')}</pre>`
      }).join('')
      if(passed){
        earn(n,'code')
        output.innerHTML+=link('week/'+n+'/game','挑战宝石跳岛 '+icon('arrow-right',16),'btn')
      }
    }
  }
  worker.postMessage({code,cases,files:runFiles,interactive})
}
function lab(n,task=false){
  const [title,goal,start,stdin,tests,hint]=weeks[n-1].project
  const key='draft-'+(user?.id||'guest')+'-'+n+(task?'task':'lab')
  const initial=task?{code:start,input:stdin}:loadedExample||{code:'print("你好，Python 冒险岛！")',input:''}
  const draft=loadedExample&&!task?initial:JSON.parse(localStorage[key]||'null')||initial
  if(initial.files)runFiles=initial.files
  loadedExample=null
  const html=`<div class="panel lab"><div class="row"><h2>${task?title:'Python 编辑器'}</h2>${button('reset',icon('rotate-ccw',15)+'重置','back')}</div>
  ${task?`<p>${goal}</p><details><summary>查看提示</summary>${esc(hint)}</details>`:''}
  <textarea id="code" spellcheck="false" aria-label="Python 代码">${esc(draft.code)}</textarea>
  <div id="files"></div>${inputPanel(draft.input)}
  <div class="controls">${button('run',icon('play',17)+'运行代码','btn')}${task?button('submit',icon('check',17)+'提交检验','btn blue'):button('save',icon('download',17)+'下载 .py','btn light')}</div>
  <h3>运行结果</h3><div id="output" aria-live="polite"><p>代码在浏览器本地运行。首次加载数据分析库需要一些时间。</p></div></div>`
  if(task)$('#activity').innerHTML=html
  else main.innerHTML=`<section class="wrap page">${back()}<h1>代码实验室</h1><select aria-label="载入课程示例" id="examples"><option value="">载入课程示例…</option>${weeks.map((w,i)=>`<optgroup label="Week ${i+1} · ${w.title}">${w.lessons.map(([t],j)=>`<option value="${i},${j}">${t}</option>`).join('')}</optgroup>`).join('')}</select>${html}</section>`
  const code=$('#code'),input=$('#stdin')
  setupFiles(code.value,true)
  const save=()=>{localStorage[key]=JSON.stringify({code:code.value,input:input.value})}
  code.oninput=input.oninput=save
  code.onkeydown=e=>{
    if(e.key==='Tab'){e.preventDefault();code.setRangeText('    ',code.selectionStart,code.selectionEnd,'end');save()}
    if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();runWithInput(code.value)}
  }
  $('[data-act=run]').onclick=()=>runWithInput(code.value)
  $('[data-act=reset]').onclick=()=>{stop();code.value=initial.code;input.value=initial.input;setupFiles(code.value,true);save();$('#output').innerHTML=''}
  if(task)$('[data-act=submit]').onclick=()=>run(code.value,tests.map(t=>t[0]),tests,n)
  else{
    $('#examples').onchange=e=>{
      if(!e.target.value)return
      const [i,j]=e.target.value.split(',')
      const [,,src,,data='']=weeks[i].lessons[j]
      stop();code.value=src;input.value=data;setupFiles(src,true);save();$('#output').innerHTML=''
    }
    $('[data-act=save]').onclick=()=>download(code.value,'quest.py')
  }
}
function download(content,name){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));a.download=name;a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function admin(){
  if(!user?.rows){location.hash='home';return}
  const {term,code,title}=user.classroom
  const table=[['学号','通关周数','星星','XP','徽章','最近获星',...weeks.map((_,i)=>'第 '+(i+1)+' 周')],...user.rows.map(({id,events:e,last})=>[
    id,count(e),e.length,xp(e),badgeNames(e).join('、')||'—',last?new Date(last).toLocaleString('zh-CN'):'—',
    ...weeks.map((_,i)=>parts.filter(p=>e.includes((i+1)+'-'+p)).map(p=>labels[p]).join('、')||'—')
  ])]
  main.innerHTML=`<section class="wrap page">${back()}<div class="row title"><h1>班级进度</h1>${button('refresh','刷新','btn light')}${button('export',icon('download',17)+'导出本班 CSV','btn')}</div>
  ${classSummary()}<p>向右滚动查看每周已完成的项目。体验账号不计入本班。</p><div class="table"><table>${table.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')}</table></div></section>`
  $('[data-act=export]').onclick=()=>{
    const rows=table.map(([id,...rest],i)=>[id,...(i?[code,title,term]:['教学班号','课程名称','学期']),...rest])
    download('\uFEFF'+rows.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n'),`PyQuest-${code}-学习进度.csv`)
  }
  $('[data-act=refresh]').onclick=async()=>{
    try{const next=await request('me');if(user?.rows&&location.hash==='#admin'){setUser(next);admin();toast('已更新')}}
    catch{toast('刷新失败，请重新登录')}
  }
}
function badges(){
  main.innerHTML=`<section class="wrap page">${back()}<h1>我的成就</h1>${classSummary()}<div class="panel"><h2>${xp()} XP　·　${events.length} / 36 星　·　${count()} / 12 枚徽章</h2><p>每周完成知识学习、编程任务、闯关游戏，分别获得 20、50、30 XP。集齐三颗星即可点亮本周徽章。${user?'':'访客进度仅保存在当前浏览器，登录后可同步账号进度。'}</p></div><div class="levels grid">${weeks.map((w,i)=>link('week/'+(i+1)+'/'+(parts.find(p=>!events.includes((i+1)+'-'+p))||'read'),`<img width="100" src="assets/world${i+1}.webp" alt=""><div><b>${w.badge}</b><div class="stars">${stars(i+1)}</div></div>`,'panel medal '+(done(i+1)?'lit':''))).join('')}</div></section>`
}
function guess(){
  const target=Math.floor(Math.random()*31)+1
  let guesses=0
  modal(`<h2>猜数字</h2><p>我藏了一个 1～31 的整数，试试用最少次数找到它。</p><form><input type="number" min="1" max="31" required autofocus><button class="btn">猜一猜</button></form><p id="history"></p>`)
  $('dialog form').onsubmit=e=>{
    e.preventDefault()
    const v=+$('dialog input').value
    guesses++
    $('#history').textContent+=v+(v>target?' 偏大　':v<target?' 偏小　':' 猜中了！共 '+guesses+' 次')
    if(v===target){beep();$('dialog form').outerHTML=button('guess','再来一局','btn')}
    else $('dialog input').select()
  }
}
function route(){
  stop();stopGame?.();stopGame=null
  dialog.close()
  const [page,id,part,index]=location.hash.slice(1).split('/')
  const n=Number(id)>=1&&Number(id)<=12&&Number.isInteger(+id)?+id:1
  header()
  runFiles={...starterFiles}
  if(page==='week')lesson(n,parts.includes(part)?part:'read',weeks[n-1].lessons[index]&&Number.isInteger(+index)?+index:0)
  else if(page==='lab')lab(n)
  else if(page==='book')book()
  else if(page==='badges')badges()
  else if(page==='admin')admin()
  else home()
  window.scrollTo(0,0)
}
document.onclick=e=>{
  const act=e.target.closest('[data-act]')?.dataset.act
  if(act==='grid'||act==='list'){
    view=localStorage.view=act
    $('.levels').className='levels '+act
    for(const b of document.querySelectorAll('.switch button'))b.classList.toggle('selected',b.dataset.act===act)
  }
  if(act==='sound'){sound=!sound;localStorage.sound=sound?'on':'off';header();beep()}
  if(act==='fox'){beep();$('.island').animate([{transform:'translateY(0)'},{transform:'translateY(-10px)'},{transform:'translateY(0)'}],380);toast(['小狐狸说：试试 print("你好！")','集齐每周三颗星，就能解锁徽章！','遇到 Bug？先读报错的最后一行。'][Math.floor(Math.random()*3)])}
  if(act==='account')account()
  if(act==='guess')guess()
  if(act==='close'||e.target===dialog||e.target.closest('dialog a'))dialog.close()
  if(act==='logout'){
    request('logout').catch(()=>{})
    sessionStorage.removeItem('token');user=null;events=JSON.parse(localStorage.guest||'[]');dialog.close()
    location.hash='home';route()
  }
  if(act==='stop')stop()
}
window.addEventListener('hashchange',route)
if(sessionStorage.token){
  main.innerHTML='<section class="wrap page"><h2>正在读取冒险进度…</h2></section>'
  try{setUser(await request('me'));sync()}
  catch{toast('暂未连接账号服务，请重新登录')}
}
route()
if(!user&&location.pathname.endsWith('/login.html'))account()
