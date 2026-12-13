// Each run has its own interpreter and working directory.
importScripts('./python/pyodide.js')

let resume
self.askLine=(prompt,transcript)=>new Promise(resolve=>{
  resume=resolve
  postMessage({prompt,transcript})
})

onmessage=async ({data:message})=>{
  if('line' in message){
    resume?.(message.line)
    resume=null
    return
  }
  const {code,cases,interactive=false,files={}}=message
  try{
    const py=await loadPyodide({indexURL:new URL('./python/',location.href).href})
    const plot=/\bmatplotlib\b|\.plot\b|\bplotting\b/.test(code)
    const packages=['pandas','numpy'].filter(p=>new RegExp('\\b'+p+'\\b').test(code))
    if(plot)packages.push('matplotlib')
    if(packages.length){
      postMessage({loading:'正在载入 '+packages.join('、')+'…'})
      await py.loadPackage(packages)
    }
    if(plot){
      const font=await fetch('./assets/chart-sc.otf')
      if(!font.ok)throw Error('图表字体加载失败，请检查网络后重试。')
      py.FS.writeFile('/tmp/chart-sc.otf',new Uint8Array(await font.arrayBuffer()))
      py.runPython(`import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager
font_path = "/tmp/chart-sc.otf"
font_manager.fontManager.addfont(font_path)
plt.rcParams["font.family"] = [font_manager.FontProperties(fname=font_path).get_name(), "DejaVu Sans"]
plt.rcParams["axes.unicode_minus"] = False
plt.rcParams["font.size"] = 12`)
    }
    const fs=py.FS
    fs.mkdir('/quest')
    fs.chdir('/quest')
    for(const [name,text] of Object.entries(files))fs.writeFile(name,text)
    py.globals.set('source',code)
    py.globals.set('interactive',interactive)
    py.globals.set('graph',plot)
    py.runPython(`import builtins, contextlib, io, sys, traceback, base64, json
from js import askLine
from pyodide.ffi import run_sync, can_run_sync
sys.path.insert(0, "/quest")

def execute(src, data):
    output, images, error = io.StringIO(), [], ""
    def read(prompt=""):
        line = sys.stdin.readline()
        if line:
            return line.removesuffix("\\n")
        if not interactive or not can_run_sync():
            raise EOFError("输入不足，请展开预填输入，每次 input() 填写一行")
        value = run_sync(askLine(str(prompt), output.getvalue()[-15000:]))
        print(str(prompt) + value)
        return value

    def capture(*args, **kwargs):
        for n in plt.get_fignums()[:4]:
            if len(images) >= 4:
                break
            buf = io.BytesIO()
            plt.figure(n).savefig(buf, format="png", bbox_inches="tight")
            image = base64.b64encode(buf.getvalue()).decode()
            if image not in images:
                images.append(image)

    old_stdin, old_input = sys.stdin, builtins.input
    sys.stdin = io.StringIO("" if data is None else data+"\\n")
    builtins.input = read
    try:
        with contextlib.redirect_stdout(output):
            if graph:
                plt.show = capture
            exec(compile(src, "quest.py", "exec"), {"__name__":"__main__"})
            if graph:
                capture()
                plt.close("all")
    except BaseException as exc:
        error = "".join(traceback.format_exception(type(exc), exc, exc.__traceback__.tb_next))
    finally:
        sys.stdin, builtins.input = old_stdin, old_input
    return json.dumps([output.getvalue()[:15000], error, images])`)
    postMessage({loading:'正在执行 Python…',running:true})
    for(const data of cases){
      py.globals.set('data',data)
      const [out,error,images]=JSON.parse(await py.runPythonAsync('execute(source,data)'))
      const outputs=[]
      for(const name of fs.readdir('/quest')){
        const path='/quest/'+name
        if(name.startsWith('.')||!fs.isFile(fs.lstat(path).mode))continue
        const bytes=fs.readFile(path)
        if(Object.hasOwn(files,name)&&new TextDecoder().decode(bytes)===files[name])continue
        outputs.push({name,bytes})
      }
      postMessage({out,error,images,outputs})
      if(error)break
    }
    postMessage({done:true})
  }catch(e){postMessage({error:String(e),done:true})}
}
