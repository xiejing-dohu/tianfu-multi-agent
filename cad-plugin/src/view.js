const style=document.createElement("style");style.textContent=STYLES;document.head.appendChild(style);
const el=id=>root.querySelector("#"+id);
const opt=(v,s,label)=>'<option value="'+escape(v)+'"'+(v===s?" selected":"")+'>'+escape(label||v)+'</option>';
const statusNames={backlog:"待安排",todo:"待处理",in_progress:"进行中",in_review:"待审查",done:"已完成",cancelled:"已取消"};
function launchData() {
  const text=issue.description || "",anchor=text.indexOf("## CAD Studio 绘图委托");
  if(anchor<0) return null;
  const section=text.slice(anchor);
  const id=section.match(/^CAD Studio 委托 · ([a-f\d]{16})\s*$/m)?.[1];
  if(!id) return null;
  const field=name=>section.match(new RegExp("^- "+name+"[：:]\\s*(.+)$","m"))?.[1]?.trim()||"";
  const spec=normalizeSpec({workflow:field("工作流").match(/\(([a-z0-9_]+)\)\s*$/)?.[1],units:field("单位"),
    revision:field("版本")||"A",formats:field("交付格式").split(/\s*\/\s*/), constraints:field("复核要求"),brief:text.slice(0,anchor).trim()||issue.title});
  return {version:1,id,spec};
}
function isPublished() {
  return launchData()?.id===draft.id || comments.some(c=>isHeader(c,"委托",draft.id)) || draft.published===true;
}
function results() { return comments.filter(c=>isHeader(c,"回件",draft.id)); }
function signoffLine() {return "附件 ID　"+evidenceStamp(files);}
function signed() {return !!evidenceStamp(files)&&comments.some(c=>isHeader(c,"签收",draft.id)&&c.content.split(/\r?\n/).includes(signoffLine()));}
function appliedReview() {return review?.id===draft.id&&review?.stamp===evidenceStamp(files) ? review : {version:1,id:draft.id,stamp:evidenceStamp(files),checks:[],note:""};}
function field(label,id,value,length,placeholder) {return '<label class="field"><span>'+label+'</span><textarea id="'+id+'" maxlength="'+length+'" placeholder="'+escape(placeholder)+'">'+escape(value)+'</textarea></label>';}
function briefMarkup() {
  const s=draft.spec,w=workflow(s.workflow);
  return '<div class="grid"><label class="field"><span>工作流</span><select id="flow" aria-describedby="flow-help">'+WORKFLOWS.map(x=>opt(x.id,s.workflow,x.name+" · "+WORKFLOW_HELP[x.id])).join("")+'</select></label>'+
    '<label class="field"><span>单位</span><select id="units">'+["mm","cm","m","in"].map(x=>opt(x,s.units)).join("")+'</select></label>'+
    '<label class="field"><span>图纸版本</span><input id="revision" maxlength="32" value="'+escape(s.revision)+'"></label></div>'+
    '<p id="flow-help" class="hint" aria-live="polite">'+escape(WORKFLOW_HELP[w.id])+'</p>'+
    field("绘图要求","brief",s.brief,3200,"零件用途、工作范围或需修改的位置")+
    field("关键尺寸与基准","dimensions",s.dimensions,2400,"参考 "+w.required_inputs.join("、"))+
    field("材料、公差与复核要求","constraints",s.constraints,1600,"指定依据、保留特征或需要复核的尺寸链")+
    '<fieldset><legend>交付格式</legend><div class="choices">'+FORMATS.map(x=>'<label><input type="checkbox" name="format" value="'+x+'"'+(s.formats.includes(x)?" checked":"")+'>'+x+'</label>').join("")+'</div></fieldset>'+
    '<details><summary>任务正文和工作流输入</summary><p class="hint">工作流所需资料　'+escape(w.required_inputs.join("、"))+'</p><pre>'+escape(issue.description||issue.title)+'</pre></details>'+
    '<div class="toolbar"><button id="publish" class="primary">发布绘图委托</button><button id="save">保存草稿</button></div>';
}
function filesMarkup() {
  const host=Array.isArray(hostFiles);
  return '<div class="toolbar"><strong>任务文件 · '+files.length+'</strong><button id="reload">刷新回件</button></div>'+
    (files.length?files.map((f,i)=>'<div class="file"><div><span class="pill">'+escape(f.source)+'</span> <b>'+escape(f.name)+'</b></div>'+
    (host&&f.verified?'<button data-file="'+i+'">打开附件卡片</button>':'<span class="hint">在任务正文或评论查看</span>')+'</div>').join(""):'<p class="hint">请在本任务的正文或评论中添加源图、导出文件或校核报告。</p>')+
    (results().length?'<details open><summary>经办人回件说明</summary>'+results().map(c=>'<pre>'+escape(c.content.slice(0,2600))+'</pre>').join("")+'</details>':'')+
    '<details><summary>本地 DXF 快览</summary><p class="hint">选择 ASCII DXF 检视二维线、圆、圆弧和直线多段线。快览在浏览器中完成。</p><input id="dxf" type="file" accept=".dxf"><canvas id="canvas" hidden></canvas><p id="dxf-note" class="hint"></p></details>';
}
function reviewMarkup() {
  const r=appliedReview(),missing=missingFormats(draft.spec,files),eligible=isPublished()&&evidenceStamp(files)&&!missing.length;
  return '<div><h2>图纸 '+escape(draft.spec.revision||"—")+' · 交付校核</h2><p class="hint">'+
    (!isPublished()?"请先发布绘图委托。":!results().length?"等待经办人回件，回件评论首行使用 "+escape(header("回件",draft.id))+"。":missing.length?"尚缺交付格式　"+escape(missing.join(" / ")):"本版所需交付格式均有文件记录。")+'</p></div>'+
    '<fieldset><legend>人工检查</legend>'+CHECKS.map((x,i)=>'<label class="check"><input type="checkbox" name="review" value="'+i+'"'+(r.checks.includes(i)?" checked":"")+'>'+escape(x)+'</label>').join("")+'</fieldset>'+
    field("复核记录","review-note",r.note,1600,"记录实测尺寸、偏差、复核方法或需要返工的内容")+
    '<div class="toolbar"><button id="signoff" class="primary" '+(!eligible||signed()?"disabled":"")+'>'+(signed()?"已签收此批文件":"签收此批文件")+'</button><button id="save-review">保存检查记录</button></div>';
}
function render() {
  if(!expanded) {
    root.innerHTML='<section class="studio compact"><div><b>CAD Studio</b><div class="meta">'+escape(issue.identifier)+' · 图纸委托及交付校核</div></div><button id="expand">打开工作台</button></section>';
    el("expand").onclick=()=>action(async()=>{expanded=true;await refresh();render();});resize();return;
  }
  const step=signed()?3:results().length?2:isPublished()?1:0;
  const who=issue.assignee_id ? (issue.assignee_type==="agent"?"智能体经办":"成员经办"):"尚未分派";
  root.innerHTML='<section class="studio"><header class="head"><div><h1>CAD Studio</h1><div class="stage">'+["委托草稿","已发布","收到回件","已签收"].map((s,i)=>'<span class="'+(i===step?"here":"")+'">'+s+'</span>').join('<span aria-hidden="true">›</span>')+'</div></div>'+
    '<div class="meta">'+escape(issue.identifier)+' · '+escape(statusNames[issue.status]||issue.status)+'<br>'+who+'</div></header>'+
    '<nav class="tabs" aria-label="CAD 工作台">'+[["brief","绘图委托"],["files","图纸与成果"],["review","交付校核"]].map(([key,name])=>'<button data-tab="'+key+'" aria-selected="'+(activeTab===key)+'">'+name+'</button>').join("")+'</nav>'+
    '<main class="body">'+(activeTab==="brief"?briefMarkup():activeTab==="files"?filesMarkup():reviewMarkup())+'</main><footer class="foot"><span id="notice" role="status">'+escape(currentMessage)+'</span></footer></section>';
  bind();resize();
}
function formSpec() {
  return normalizeSpec({workflow:el("flow").value,revision:el("revision").value,units:el("units").value,brief:el("brief").value,dimensions:el("dimensions").value,
    constraints:el("constraints").value,formats:[...root.querySelectorAll("input[name=format]:checked")].map(x=>x.value)});
}
function editedDraft() {
  const spec=formSpec();
  if(JSON.stringify(spec)===JSON.stringify(draft.spec))return draft;
  return {version:1,id:freshId(),spec};
}
function formReview() {
  return {...appliedReview(),checks:[...root.querySelectorAll("input[name=review]:checked")].map(x=>Number(x.value)),note:clean(el("review-note").value,1600)};
}
async function saveDraft() {
  const next=editedDraft();
  storedDraft=await saveValue("brief",next,storedDraft);
  draft=next;unsaved=false;files=collectFiles(issue,comments,draft.id,hostFiles);
}
async function publish() {
  const s=formSpec();
  if(!s.brief||!s.revision||!s.formats.length) throw Error("请填写绘图要求、图纸版本，并选择交付格式。");
  await saveDraft();
  comments=await getComments();
  if(!isPublished()) {
    const posted=await call("POST",issuePath()+"/comments",{content:summary(draft.spec,draft.id)});
    comments.push(posted);
  }
  if(!draft.published) {
    const next={...draft,published:true};
    storedDraft=await saveValue("brief",next,storedDraft);draft=next;
  }
  currentMessage="委托已记录在本任务中。当前经办人可在任务运行时读取。";render();
}
async function saveReview() {
  const next=formReview();
  storedReview=await saveValue("review",next,storedReview);review=next;checkDirty=false;
}
async function signoff() {
  const next=formReview();
  if(next.checks.length!==CHECKS.length||!next.note) throw Error("请完成全部人工检查并填写复核记录。");
  await saveReview();
  await refresh();
  if(next.id!==draft.id||next.stamp!==evidenceStamp(files)) {render();throw Error("交付文件已更新，请重新核对。");}
  if(!isPublished()||!evidenceStamp(files)||missingFormats(draft.spec,files).length) throw Error("本版交付证据不完整，暂时无法签收。");
  if(!signed()) comments.push(await call("POST",issuePath()+"/comments",{content:[header("签收",draft.id),signoffLine(),...CHECKS.map(x=>"☑ "+x),fenced(next.note)].join("\n\n")}));
  currentMessage="已将本批次的人工签收记录写入任务评论。";render();
}
function bind() {
  for(const tab of root.querySelectorAll("[data-tab]")) tab.onclick=()=>action(async()=>{
    if((unsaved||checkDirty)&&tab.dataset.tab!==activeTab) throw Error("当前有未保存的修改，请先保存。");
    if(!unsaved&&!checkDirty)await refresh();activeTab=tab.dataset.tab;render();
  });
  const button=(id,fn)=>{if(el(id))el(id).onclick=()=>action(fn);};
  button("save",async()=>{await saveDraft();currentMessage="已保存此任务的草稿。";render();});
  button("publish",publish);button("reload",async()=>{await refresh();currentMessage="已读取最新任务文件和回件。";render();});
  button("save-review",async()=>{await saveReview();currentMessage="检查记录已保存。";render();});button("signoff",signoff);
  if(activeTab==="brief"){
    for(const field of root.querySelectorAll("input,textarea,select"))field.oninput=()=>{unsaved=true;notice("有未保存的修改。");};
    el("flow").onchange=()=>{const w=workflow(el("flow").value);
      el("flow-help").textContent=WORKFLOW_HELP[w.id];
      el("dimensions").placeholder="参考 "+w.required_inputs.join("、");
      for(const box of root.querySelectorAll("input[name=format]")) box.checked=defaultFormats(w.id).includes(box.value);unsaved=true;notice("已填入本工作流的常用交付格式，可继续调整。");};
  }
  if(activeTab==="review")for(const field of root.querySelectorAll("input,textarea"))field.oninput=()=>{checkDirty=true;notice("有未保存的检查记录。");};
  if(el("dxf"))el("dxf").onchange=()=>action(async()=>{el("canvas").hidden=true;el("dxf-note").textContent="";await showLocalDxf(el("dxf").files[0],el("canvas"),el("dxf-note"));resize();});
  for(const btn of root.querySelectorAll("[data-file]"))btn.onclick=()=>action(async()=>{
    await send({kind:"ui.issueAttachment",fileId:files[Number(btn.dataset.file)].id});
    notice("文件卡片已显示在工作台下方，可查看或下载。");
  });
}
async function refresh() {
  const [latest,c,raw,r]=await Promise.all([call("GET",issuePath()),getComments(),readStorage("brief"),readStorage("review")]);
  issue=latest;comments=c;storedDraft=raw;storedReview=r;
  const saved=parseStored(raw);
  if(saved && (!PACKET.test(saved.id)||!saved.spec))throw Error("保存的委托记录无效。");
  draft=saved?{...saved,spec:normalizeSpec(saved.spec)}:launchData()||draft||{version:1,id:freshId(),spec:initialSpec(issue)};
  review=parseStored(r);hostFiles=null;
  if(hasNativeFiles&&expanded) hostFiles=(await send({kind:"ui.issueAttachments"})).files;
  files=collectFiles(issue,comments,draft.id,hostFiles);
}
async function boot() {
  root.textContent="正在读取任务…";
  try{
    context=await call("GET","/context");if(!context?.issue?.id)throw Error("请从一项天覆科技任务打开 CAD Studio。");
    issue=context.issue;
    await refresh();
    if(!expanded && (storedDraft||launchData())){expanded=true;await refresh();}
    render();
  }catch(error){root.textContent="CAD Studio · "+(error?.message||"无法读取任务");resize();}
}
boot();
