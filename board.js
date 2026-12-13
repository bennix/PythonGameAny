import * as T from './assets/three.module.min.js'
export function createBoard(el,goTo,n){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,3,-3,.1,100)
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
  renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  el.replaceChildren(renderer.domElement)
  camera.position.set(0,9,6);camera.lookAt(0,.1,0)
  const hemi=new T.HemisphereLight(0xfffcfb,0xb4cdf6,1.95)
  const sun=new T.DirectionalLight(0xfff2d6,2.25)
  sun.position.set(-4,8,4)
  scene.add(hemi,sun)
  const cube=new T.BoxGeometry(),materials=new Map()
  function box(parent,c,x,y,z,w,h,d){
    if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}))
    const obj=new T.Mesh(cube,materials.get(c))
    obj.scale.set(w,h,d);obj.position.set(x,y,z);parent.add(obj)
    return obj
  }
  const group=(parent=scene)=>{const g=new T.Group();parent.add(g);return g}
  const tiles=[],gems=[],surfaces=[]
  const colors=[0x86cc48,0xffba3c,0xbc8bef,0x7edec5]
  const grass=colors[(n-1)%4]
  const coord=i=>[i%5-2,Math.floor(i/5)-2]
  for(let i=0;i<25;i++){
    const g=group(),[x,z]=coord(i)
    g.position.set(x,0,z)
    tiles.push(g)
    box(g,0xa06442,0,-.36,0,.95,.48,.95)
    const top=box(g,grass,0,-.09,0,.97,.18,.97)
    top.userData.cell=i;surfaces.push(top)
    for(let j=0;j<3;j++)box(g,0xffed91,-.37+j*.1,.006,-.34+(i*j%4)*.15,.08,.01,.08)
    const gem=group(g)
    gems.push(gem)
    box(gem,0x1376ed,0,0,0,.36,.36,.36).rotation.set(.7,.25,.78)
    box(gem,0x51eeff,0,.09,.03,.32,.29,.32).rotation.set(.7,.25,.78)
    box(gem,0xffffff,.08,.22,.12,.08,.08,.09)
  }
  const chest=group(tiles[4])
  box(chest,0x8e4522,0,.25,0,.74,.48,.54)
  box(chest,0xf8ab21,0,.35,0,.76,.055,.56)
  for(const x of [-.25,.25])box(chest,0xf4971a,x,.26,0,.075,.5,.56)
  box(chest,0xffdf32,0,.33,.3,.15,.18,.04)
  const fox=group(),body=group(fox),tail=group(body)
  const orange=0xff7015,white=0xfff4d9,dark=0x311927
  box(body,orange,0,.33,0,.48,.39,.39)
  box(body,0x08bead,0,.49,0,.58,.12,.54)
  box(body,orange,0,.81,0,.77,.53,.59)
  box(body,white,0,.68,.26,.81,.18,.15)
  box(body,white,0,.67,.34,.35,.18,.17)
  box(body,dark,0,.77,.44,.13,.07,.08)
  tail.position.set(.16,.28,-.1)
  box(tail,orange,.27,.06,-.18,.48,.23,.25)
  box(tail,white,.53,.13,-.18,.19,.24,.25)
  for(const s of [-1,1]){
    box(fox,dark,.16*s,.09,.02,.16,.18,.24)
    box(body,orange,s*.28,1.17,0,.19,.25,.2)
    box(body,dark,s*.28,1.31,0,.19,.06,.2)
    box(body,dark,s*.2,.86,.31,.088,.13,.035)
    box(body,white,s*.2-.018,.9,.334,.035,.04,.02)
    box(body,orange,s*.28,.33,.03,.11,.19,.26)
  }
  fox.scale.setScalar(.84)
  const sparkles=Array.from({length:24},(_,i)=>box(scene,[0xffba28,0x21c4fd,0xff6431][i%3],0,0,0,.09,.09,.09))
  const shadow=box(scene,0x708350,0,.018,0,.58,.02,.42)
  const resize=new ResizeObserver(()=>{
    const w=el.clientWidth,h=el.clientHeight
    const half=Math.max(2.87,2.94*h/w)
    camera.top=half;camera.bottom=-half;camera.left=-half*w/h;camera.right=-camera.left
    camera.updateProjectionMatrix();renderer.setSize(w,h)
  })
  resize.observe(el)
  const ray=new T.Raycaster()
  renderer.domElement.onclick=e=>{
    const rect=el.getBoundingClientRect()
    ray.setFromCamera(new T.Vector2(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height),camera)
    const hit=ray.intersectObjects(surfaces,false).find(o=>o.object.parent.visible)
    if(hit)goTo(hit.object.userData.cell)
  }
  let pos=-1,fromX=0,fromZ=0,jump=0,burst=-2000,won=false,total=0
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
  renderer.setAnimationLoop(time=>{
    if(pos<0)return
    const t=reduce?0:time*.0026
    const f=reduce?1:Math.min(1,Math.max(0,(time-jump)/310)),[x,z]=coord(pos)
    fox.position.set(fromX+(x-fromX)*f,Math.sin(f*Math.PI)*.62,fromZ+(z-fromZ)*f)
    shadow.position.set(fox.position.x,.018,fox.position.z)
    body.position.y=Math.sin(2*t)*.026
    tail.rotation.z=.32+Math.sin(t*3)*.24
    fox.rotation.y=won?t*2:Math.sin(t)*.19+(x-fromX)*(1-f)*.9
    chest.position.y=total===4?.12+Math.sin(t*3)*.12:0
    gems.forEach((g,i)=>{g.rotation.y=t+i;g.position.y=.44+Math.sin(2*t+i)*.08})
    sparkles.forEach((s,i)=>{
      const age=(time-burst)/840
      s.visible=!reduce&&age<1
      if(s.visible)s.position.set(x+Math.cos(i*7)*age*2,Math.sin(age*Math.PI)*2+.3,z+Math.sin(i*7)*age*2)
    })
    renderer.render(scene,camera)
  })
  return {
    update(s,ev){
      if(s.pos!==pos||ev==='reset'){
        const instant=ev==='reset'
        fromX=instant?coord(s.pos)[0]:fox.position.x;fromZ=instant?coord(s.pos)[1]:fox.position.z
        pos=s.pos;jump=instant?-1000:performance.now()
      }
      won=s.gems===4&&pos===4
      if(s.gems>total||won)burst=performance.now()
      total=s.gems
      tiles.forEach((g,i)=>{g.visible=!s.holes.includes(i);gems[i].visible=s.crystals.includes(i)})
      chest.visible=pos!==4
    },
    dispose(){resize.disconnect();renderer.setAnimationLoop(null);cube.dispose();materials.forEach(m=>m.dispose());renderer.dispose()}
  }
}
