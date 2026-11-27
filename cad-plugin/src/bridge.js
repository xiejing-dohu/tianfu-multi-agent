// Port protocol v2, compatible with @multica/plugin-sdk. Every Action request
// runs in the authenticated host and is constrained by this installation's scopes.
const port=globalThis.__multicaPluginBridgePortV2;
const root=document.getElementById("root");
if (!port) {
  root.textContent="请在天覆科技任务中打开 CAD Studio。";
  return;
}
delete globalThis.__multicaPluginBridgePortV2;
let messageSeq=0,hasNativeFiles=false;
const pending=new Map();
port.onmessage=event=>{
  const message=event.data;
  if(message?.kind==="theme") {
    if(typeof message.issueAttachments==="boolean") hasNativeFiles=message.issueAttachments;
    for(const [key,value] of Object.entries(message.theme||{})) if(key.startsWith("--")) document.documentElement.style.setProperty(key,value);
    return;
  }
  const handler=pending.get(message?.id);
  if(!handler) return;
  clearTimeout(handler.timer);pending.delete(message.id);
  if(message.ok) handler.resolve(message.data);
  else handler.reject(Object.assign(new Error(message.error || "宿主拒绝了请求"), {status:message.status}));
};
port.start();
function send(payload,timeout=15000) {
  const id="cad"+(++messageSeq);
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{pending.delete(id);reject(new Error("天覆科技未及时响应，请刷新后确认结果。"));},timeout);
    pending.set(id,{resolve,reject,timer});port.postMessage({...payload,id});
  });
}
const call=(method,path,body)=>send({kind:"action",method,path,body});
function resize() { port.postMessage({kind:"ui.resize",id:"height"+(++messageSeq),height:Math.ceil(root.getBoundingClientRect().height)+4}); }
new ResizeObserver(resize).observe(root);
function storagePath(key) { return "/storage/workspace/"+encodeURIComponent("cad:"+issue.id+":"+key); }
async function readStorage(key) {
  try { return (await call("GET",storagePath(key))).value; }
  catch(error) {if(error.status===404)return null;throw error;}
}
const issuePath=()=>"/issues/"+encodeURIComponent(issue.id);
const getComments=async()=> (await call("GET",issuePath()+"/comments")).comments.filter(c=>!c.deleted_at&&(!c.type||c.type==="comment"));
let issue,context,comments=[],files=[],hostFiles=null,draft=null,storedDraft=null,review=null,storedReview=null,activeTab="brief",expanded=IS_MODAL,busy=false;
let currentMessage="",unsaved=false,checkDirty=false;
async function saveValue(key,record,baseline) {
  const raw=await readStorage(key);
  if(raw!==baseline) throw Error("另一位成员已更新此任务。请保留当前输入并刷新，核对后再保存。");
  const serialized=JSON.stringify(record);
  await call("PUT",storagePath(key),{value:serialized});
  return serialized;
}
function parseStored(raw) {
  if(raw===null) return null;
  try { const data=JSON.parse(raw); if(data&&data.version===1) return data; } catch {}
  throw Error("任务的 CAD 工作记录格式不兼容，无法安全编辑。");
}
function notice(text) {
  currentMessage=text;
  const el=root.querySelector("#notice");
  if(el)el.textContent=text;
  resize();
}
async function action(fn) {
  if(busy) return;
  busy=true;
  root.setAttribute("aria-busy","true");
  try { await fn(); }
  catch(error){notice(error?.message||"操作失败，请重试。");}
  finally{busy=false;root.removeAttribute("aria-busy");}
}
