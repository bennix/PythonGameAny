import {makeKernel} from './assets/kernel.js'
const directions={up:-5,left:-1,down:5,right:1}
function neighbours(cell){
  return Object.entries(directions).filter(([key,d])=>cell+d>=0&&cell+d<25&&
    !(key==='left'&&cell%5===0)&&!(key==='right'&&cell%5===4))
}
export function adventure(week){
  return makeKernel({
    init(seed,{int,pick}){
      const holes=pick([[6,8,16,18],[7,10,13,17],[3,6,16,17],[7,8,12,15],[6,11,13,18]])
      const deck=[...week.quiz]
      const crystals=[pick([0,1,5]),pick([2,9,14]),pick([19,23,24]),pick([20,21])]
      return {holes,crystals,pos:22,steps:0,gems:0,miss:0,question:null,feedback:'',wrong:false,
        deck:crystals.map(()=>{
          const [prompt,answer,b,c,why]=deck.splice(int(0,deck.length-1),1)[0]
          const options=[b,c]
          options.splice(int(0,2),0,answer)
          return {prompt,options,why,answer}
        })}
    },
    actions(s){
      if(s.question)return s.question.options.map((text,i)=>({id:'pick'+i,text}))
      return neighbours(s.pos).filter(([,d])=>!s.holes.includes(s.pos+d)).map(([id,d])=>({id,d}))
    },
    apply(s,a){
      if(s.question){
        const q=s.question
        s.wrong=q.answer!==a.text
        s.feedback=q.why
        if(s.wrong){s.miss++;return}
        s.gems++
        s.crystals[s.crystals.indexOf(s.pos)]=-1
        s.question=null
      }else{
        s.steps++
        s.pos+=a.d
        s.feedback=''
        s.wrong=false
        const index=s.crystals.indexOf(s.pos)
        if(index>=0)s.question=s.deck[index]
        if(s.pos===4&&s.gems!==4)s.feedback='还需要 '+(4-s.gems)+' 颗宝石才能开启宝箱。'
      }
    },
    status:s=>s.gems===4&&s.pos===4?'won':'playing',
    progress:s=>(s.gems+(s.gems===4&&s.pos===4?1:0))/5,
    phase:s=>s.question?'quiz':'explore'
  })
}
export function play(el,n,w,finish,beep){
  const kernel=adventure(w),api=kernel.api
  window.__GA__=api
  el.innerHTML=`<div class="play panel"><div class="gameview"><div class="map3d"></div><div class="hud"></div></div><div class="side"></div></div>`
  const map=el.querySelector('.map3d'),side=el.querySelector('.side')
  const keyMap={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',w:'up',a:'left',s:'down',d:'right'}
  let board
  function step(action){
    if(!api.step(action)&&api.status()==='playing'&&!kernel.S.question){
      side.querySelector('.hint').textContent='这边没有路，换个方向试试。'
      beep(false)
    }
  }
  function render(ev){
    const s=kernel.S,q=s.question,won=api.status()==='won'
    if(board)board.update(s,ev)
    else map.innerHTML=Array.from({length:25},(_,i)=>`<button class="tile ${s.holes.includes(i)?'hole':''}" data-cell="${i}">${s.pos===i?'🦊':s.crystals.includes(i)?'💎':i===4?'🎁':''}</button>`).join('')
    el.querySelector('.hud').textContent='◆ '+s.gems+' / 4　·　'+s.steps+' 步'
    const feedback=`<p class="hint ${s.wrong?'wrong':''}" aria-live="polite">${s.wrong?'再想想！':s.feedback&&s.pos!==4?'获得宝石！':''}${s.feedback}</p>`
    if(won){
      const record='record-local-'+n
      const best=Math.min(s.steps,Number(localStorage[record])||Infinity)
      localStorage[record]=best
      side.innerHTML=`<h2>宝箱已开启！</h2><p>收集 4 颗宝石，用了 ${s.steps} 步。${s.miss?'答错后修正了 '+s.miss+' 次。':'全部一次答对！'} 本机最短纪录为 ${best} 步。</p><a class="btn" href="#badges">查看我的成就</a> <button class="btn light" data-move="retry">再玩一次</button>`
      if(ev==='step'){finish();beep()}
      return
    }
    if(q){
      side.innerHTML=`<small>宝石谜题 · ${s.gems+1} / 4</small><h3>${q.prompt.replaceAll('<','&lt;')}</h3>${q.options.map((x,i)=>`<button class="answer" data-move="pick${i}">${'ABC'[i]}　${x.replaceAll('<','&lt;')}</button>`).join('')}${feedback}`
      if(s.wrong)beep(false)
    }else{
      if(s.feedback&&s.pos!==4)beep()
      side.innerHTML=`<h2>宝石跳岛</h2><p>${s.gems<4?'带小狐狸踩上蓝宝石，解开 4 道谜题，再去右上角开宝箱。试试用最少的步数通关！':'宝石集齐了，前往右上角的宝箱！'}</p>${feedback}<div class="pad">${['up','left','down','right'].map((d,i)=>`<button class="btn light" aria-label="${['上','左','下','右'][i]}" data-move="${d}">${'↑←↓→'[i]}</button>`).join('')}</div><p>方向键、WASD 或点击相邻方块移动</p><button class="back" data-move="retry">换一张地图</button>`
    }
  }
  kernel.on(render)
  const reset=()=>api.reset(crypto.getRandomValues(new Uint32Array(1))[0])
  reset()
  function goTo(cell){
    const move=neighbours(kernel.S.pos).find(([,d])=>kernel.S.pos+d===cell)
    if(move)step(move[0])
  }
  import('./board.js').then(({createBoard})=>{
    if(!map.isConnected)return
    board=createBoard(map,goTo,n)
    board.update(kernel.S,'reset')
  }).catch(()=>render('fallback'))
  el.onclick=e=>{
    const move=e.target.closest('button')?.dataset.move
    if(move==='retry')reset()
    else if(move)step(move)
    if(e.target.dataset.cell)goTo(+e.target.dataset.cell)
  }
  function key(e){
    if(document.querySelector('dialog').open||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
    if(keyMap[e.key]){e.preventDefault();step(keyMap[e.key])}
  }
  window.addEventListener('keydown',key)
  return ()=>{board?.dispose();delete window.__GA__;window.removeEventListener('keydown',key)}
}
