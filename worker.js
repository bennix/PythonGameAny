// One isolated interpreter per run. Terminating this worker also stops infinite loops.
importScripts('./python/pyodide.js')
onmessage=async ({data:{code,cases}})=>{
  try{
    const py=await loadPyodide({indexURL:new URL('./python/',location.href).href})
    const plot=/\bmatplotlib\b/.test(code)
    const packages=['pandas','matplotlib','numpy'].filter(p=>new RegExp('\\b'+p+'\\b').test(code))
    if(packages.length){
      postMessage({loading:'正在载入 '+packages.join('、')+'…'})
      await py.loadPackage(packages)
    }
    if(plot) py.runPython(`import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
plt.show = lambda: None`)
    py.globals.set('source',code)
    py.runPython(`import contextlib, io, sys, traceback, base64, json
def execute(src, data, graph):
    output, images, error = io.StringIO(), [], ""
    def read(prompt=""):
        try:
            return next(lines)
        except StopIteration:
            raise EOFError("输入不足，请在输入框中每行填写一个值")
    lines = iter(data.split("\\n"))
    old = sys.stdin
    sys.stdin = io.StringIO(data+"\\n")
    try:
        with contextlib.redirect_stdout(output):
            exec(compile(src, "quest.py", "exec"), {"__name__":"__main__", "input":read})
        if graph:
            for n in plt.get_fignums()[:4]:
                buf = io.BytesIO()
                plt.figure(n).savefig(buf, format="png", bbox_inches="tight")
                images.append(base64.b64encode(buf.getvalue()).decode())
            plt.close("all")
    except BaseException as exc:
        error = "".join(traceback.format_exception(type(exc), exc, exc.__traceback__.tb_next))
    finally:
        sys.stdin = old
    return json.dumps([output.getvalue()[:15000],error,images])`)
    postMessage({loading:'正在执行 Python…',running:true})
    for(const data of cases){
      py.globals.set('data',data)
      const [out,error,images]=JSON.parse(py.runPython('execute(source,data,'+(plot?'True':'False')+')'))
      postMessage({out,error,images})
      if(error)break
    }
    postMessage({done:true})
  }catch(e){postMessage({error:String(e),done:true})}
}
