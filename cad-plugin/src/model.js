const WORKFLOWS = [
  {id:"draft_2d", name:"二维绘图", required_inputs:["零件或图纸用途", "轮廓与关键尺寸", "孔位与基准", "公差及技术要求"], required_artifacts:["dxf", "preview", "review_report"]},
  {id:"inspect_cad", name:"现有图纸审查", required_inputs:["源文件", "待核对的尺寸或图层", "审核依据"], required_artifacts:["preview", "review_report"]},
  ...UPSTREAM_WORKFLOWS
];
const FORMATS = ["DXF","DWG","SVG","PDF","STEP","STL","SLDPRT","SLDASM","SLDDRW","PNG","CSV","JSON"];
const CHECKS = ["已逐项核对委托尺寸、单位和版本", "已检查全部交付文件及其预览", "已核对工程约束、偏差和待确认项"];
const ALIASES = {STEP:["step","stp"], PNG:["png"], JSON:["json"]};
const FORMAT_HINTS = {dxf:"DXF",dwg:"DWG",pdf:"PDF",step:"STEP",stl:"STL",sldprt:"SLDPRT",sldasm:"SLDASM",slddrw:"SLDDRW",preview:"PNG",before_after_preview:"PNG",bom:"CSV",review_report:"JSON"};
const UUID = /^[a-f\d]{8}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{12}$/i;
const PACKET = /^[a-f\d]{16}$/;
const header = (kind,id) => "CAD Studio "+kind+" · "+id;
const isHeader = (row,kind,id) => (row?.content || "").split(/\r?\n/,1)[0] === header(kind,id);
const workflow = id => WORKFLOWS.find(item=>item.id===id) || WORKFLOWS[0];
const defaultFormats = id => [...new Set(workflow(id).required_artifacts.map(i=>FORMAT_HINTS[i]).filter(Boolean))];
const clean = (text,length) => typeof text==="string" ? text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,"").trim().slice(0,length) : "";
const escape = value => String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function safeFilename(value) {
  const name = clean(value,240).replace(/\\([\[\]()\\])/g,"$1").split(/[\\/]/).pop().replace(/[\u202a-\u202e\u2066-\u2069]/g,"").slice(0,150);
  return name || "未命名附件";
}
function fileType(name) { return (name.match(/\.([a-z0-9]{1,8})$/i)?.[1] || "").toLowerCase(); }
function attachmentRefs(content) {
  const out = [];
  const md = /(?:!file|!)?\[((?:\\.|[^\]\\\r\n]){0,384})\]\((?:https?:\/\/[^/\s()]+)?\/api\/attachments\/([a-f\d-]{36})\/download\)/gi;
  for (const match of String(content || "").matchAll(md)) {
    if (UUID.test(match[2])) out.push({id:match[2].toLowerCase(),name:safeFilename(match[1])});
  }
  return out;
}
function normalizeSpec(value) {
  const flow = workflow(value?.workflow).id;
  return {workflow:flow,revision:clean(value?.revision,32),units:["mm","cm","m","in"].includes(value?.units)?value.units:"mm",
    formats:FORMATS.filter(x=>Array.isArray(value?.formats)&&value.formats.includes(x)),
    brief:clean(value?.brief,3200),dimensions:clean(value?.dimensions,2400),constraints:clean(value?.constraints,1600)};
}
function initialSpec(issue) {
  return normalizeSpec({workflow:WORKFLOWS[0].id, revision:"A", units:"mm", formats:defaultFormats(WORKFLOWS[0].id),
    brief:"", dimensions:"", constraints:""});
}
function freshId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(8)), b=>b.toString(16).padStart(2,"0")).join("");
}
function fenced(text) {
  const fence = "~".repeat(Math.max(3,...(text.match(/~+/g)||[]).map(x=>x.length+1)));
  return fence+"\n"+text+"\n"+fence;
}
function summary(spec,id) {
  return [header("委托",id),"","工作流　"+workflow(spec.workflow).name,"单位　"+spec.units,"版本\n"+fenced(spec.revision),"交付格式　"+spec.formats.join(" / "),
    "绘图要求\n"+fenced(spec.brief),"关键尺寸与基准\n"+fenced(spec.dimensions),"工程约束\n"+fenced(spec.constraints||"未填写"),
    "请当前经办人按任务中的 CAD Studio 技能执行。将文件作为同一任务的评论附件交付，评论首行使用以下回件编号。",fenced(header("回件",id))].join("\n\n");
}
function collectFiles(issue,comments,id,hostFiles) {
  const rows = new Map();
  function add(file,source,commentId,verified) {
    if (!UUID.test(file.id)) return;
    const key=file.id.toLowerCase();
    const existing=rows.get(key);
    if (existing?.verified && !verified) return;
    rows.set(key,{id:key,name:safeFilename(file.name),source,commentId,verified});
  }
  const current = new Set(comments.filter(c=>isHeader(c,"回件",id)).map(c=>c.id));
  function sourceFor(cid) { return !cid ? "任务输入" : current.has(cid) ? "本版回件" : "任务评论"; }
  for (const file of attachmentRefs(issue.description)) add(file,"任务输入","",false);
  for (const row of comments.filter(c=>!c.deleted_at)) for (const file of attachmentRefs(row.content)) add(file,sourceFor(row.id),row.id,false);
  for (const file of hostFiles || []) {
    const cid = file.comment_id || "";
    add({id:file.id,name:file.filename},sourceFor(cid),cid,true);
  }
  return [...rows.values()].map(f=>hostFiles && !f.verified ? {...f,source:"附件引用待核实"} : f);
}
function evidenceStamp(files) { return files.filter(x=>x.source==="本版回件").map(x=>x.id).sort().join(","); }
function missingFormats(spec,files) {
  const exts = new Set(files.filter(x=>x.source==="本版回件").map(x=>fileType(x.name)));
  return spec.formats.filter(f=>!(ALIASES[f] || [f.toLowerCase()]).some(x=>exts.has(x)));
}
