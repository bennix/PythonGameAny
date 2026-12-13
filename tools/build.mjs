import {mkdirSync,copyFileSync,readFileSync,writeFileSync,cpSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'

mkdirSync('dist/python',{recursive:true})
cpSync('assets','dist/assets',{recursive:true})
const files=['style.css','app.js','game.js','board.js','course.js','files.js','worker.js','assets/kernel.js']
const hash=createHash('sha256')
for(const file of files)hash.update(readFileSync(file))
const version=hash.digest('hex').slice(0,12)
for(const file of ['index.html',...files]){
  let source=readFileSync(file,'utf8')
  for(const target of files){
    source=source.replaceAll('"'+target+'"','"'+target+'?v='+version+'"')
      .replaceAll("'./"+target+"'", "'./"+target+'?v='+version+"'")
  }
  writeFileSync('dist/'+file,source)
}
copyFileSync('dist/index.html','dist/login.html')
copyFileSync('.nojekyll','dist/.nojekyll')
for(const file of ['pyodide.js','pyodide.asm.js','pyodide.asm.wasm','pyodide-lock.json','python_stdlib.zip'])
  copyFileSync('node_modules/pyodide/'+file,'dist/python/'+file)
const {packages}=JSON.parse(readFileSync('dist/python/pyodide-lock.json'))
const seen=new Set()
function get(name){
  if(seen.has(name))return
  seen.add(name)
  const {depends,file_name,sha256}=packages[name]
  depends.forEach(get)
  const dest='dist/python/'+file_name
  const valid=()=>existsSync(dest)&&createHash('sha256').update(readFileSync(dest)).digest('hex')===sha256
  if(!valid()){
    console.log(file_name)
    execFileSync('curl',['--retry','3','--max-time','120','-fsSL','https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'+file_name,'-o',dest])
    if(!valid())throw Error('Bad checksum '+file_name)
  }
}
get('pandas')
get('matplotlib')
for(const lib of ['lucide-static','three','@fontsource/nunito']) copyFileSync('node_modules/'+lib+'/LICENSE','dist/assets/'+lib.split('/').pop()+'-LICENSE.txt')
for(const file of ['three.core.min.js','three.module.min.js'])copyFileSync('node_modules/three/build/'+file,'dist/assets/'+file)
copyFileSync('node_modules/@fontsource/nunito/files/nunito-latin-900-normal.woff2','dist/assets/nunito.woff2')
const icons='map book-open code-xml trophy volume-2 volume-x chevron-right chevron-down chevron-left arrow-right layout-grid list play rotate-ccw check x search circle-check lightbulb terminal copy rocket arrow-left pause square download flag target sparkles menu keyboard'.split(' ')
writeFileSync('dist/assets/icons.svg','<svg xmlns="http://www.w3.org/2000/svg">'+icons.map(name=>{
  const svg=readFileSync('node_modules/lucide-static/icons/'+name+'.svg','utf8')
  return '<symbol viewBox="0 0 24 24" id="'+name+'">'+svg.split(/<svg[^>]*>/)[1].split('</svg>')[0]+'</symbol>'
}).join('')+'</svg>')
