// Lightweight model-space inspection of XY LINE, CIRCLE, ARC and straight LWPOLYLINE.
// The runner creates full previews and handles layers, inserts, hatches and text.
function readDxf(text) {
  if (!text || text.includes("\0")) throw Error("请选择 ASCII DXF 文件；二进制 DXF 需由运行器转换。");
  const lines=text.replace(/^\uFEFF/,"").split(/\r\n|\r|\n/);
  if (lines.length>400000) throw Error("图纸超过本地快览的实体行数限制。");
  const figures=[], omitted=new Map();
  let section="", entity=null, sectionName=false;
  function skip(type) { omitted.set(type,(omitted.get(type)||0)+1); }
  function finish() {
    if (!entity) return;
    const {type,values}=entity; entity=null;
    if (values.some(v=>v[0]===67 && v[1]==="1")) return;
    const field=(n)=>values.find(e=>e[0]===n)?.[1];
    const num=(n)=>{const v=field(n);return v===undefined||v===""?NaN:Number(v);};
    const valid=xs=>xs.every(x=>Number.isFinite(x)&&Math.abs(x)<=1e12);
    const x=num(10),y=num(20);
    if ((field(210)!==undefined && num(210)!==0)||(field(220)!==undefined && num(220)!==0)||(field(230)!==undefined && num(230)!==1)) return skip(type);
    if (type==="LINE" && valid([x,y,num(11),num(21)])) figures.push({kind:"poly",points:[[x,y],[num(11),num(21)]]});
    else if ((type==="CIRCLE" || type==="ARC") && valid([x,y,num(40)]) && num(40)>0) {
      const a=type==="CIRCLE"?0:num(50), b=type==="CIRCLE"?360:num(51);
      if (!valid([a,b])) return skip(type);
      const delta=type==="CIRCLE"?360:((b-a)%360+360)%360;
      const points=[],n=Math.max(4,Math.ceil(delta/6));
      for(let k=0;k<=n;k++) {
        const th=(a+delta*k/n)*Math.PI/180;
        points.push([x+num(40)*Math.cos(th),y+num(40)*Math.sin(th)]);
      }
      figures.push({kind:"poly",points});
    } else if(type==="LWPOLYLINE") {
      let point; const points=[];
      for(const [code,value] of values) {
        if(code===42 && Number(value)!==0) return skip(type+"(含圆弧)");
        if(code===10) { point=[Number(value),NaN]; points.push(point); }
        if(code===20 && point) point[1]=Number(value);
      }
      if(points.length<2 || !points.every(valid)) return skip(type);
      if((num(70)&1)===1) points.push(points[0]);
      figures.push({kind:"poly",points});
    } else skip(type);
  }
  let entityCount=0;
  for(let i=0;i+1<lines.length;i+=2) {
    const code=Number(lines[i].trim()), val=lines[i+1].trim();
    if(code===0) {
      finish();
      if(val==="SECTION") { sectionName=true; section=""; }
      else if(val==="ENDSEC" || val==="EOF") section="";
      else if(section==="ENTITIES") {
        if(++entityCount>10000) throw Error("图纸超过一万个实体，请使用运行器生成预览。");
        entity={type:val.slice(0,32),values:[]};
      }
    } else if(sectionName&&code===2) { section=val; sectionName=false; }
    else if(entity) entity.values.push([code,val]);
  }
  finish();
  if (!figures.length) throw Error("未找到可快览的模型空间二维线、圆、圆弧或直线多段线。");
  return {figures,omitted};
}
async function showLocalDxf(file,canvas,note) {
  if(!file) return;
  if(!/\.dxf$/i.test(file.name) || file.size>4*1024*1024) throw Error("请选择不超过 4 MiB 的 ASCII DXF 文件。");
  const {figures,omitted}=readDxf(await file.text());
  const bounds=[Infinity,Infinity,-Infinity,-Infinity];
  for(const figure of figures) for(const [x,y] of figure.points) {
    bounds[0]=Math.min(bounds[0],x);bounds[1]=Math.min(bounds[1],y);
    bounds[2]=Math.max(bounds[2],x);bounds[3]=Math.max(bounds[3],y);
  }
  const width=960,height=420,pad=22;
  const scale=Math.min((width-pad*2)/Math.max(1e-9,bounds[2]-bounds[0]),(height-pad*2)/Math.max(1e-9,bounds[3]-bounds[1]));
  const cx=(bounds[0]+bounds[2])/2,cy=(bounds[1]+bounds[3])/2;
  canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext("2d");
  ctx.fillStyle="#112627";ctx.fillRect(0,0,width,height);ctx.strokeStyle="#8fe1c9";ctx.lineWidth=1.6;
  for(const figure of figures) {
    ctx.beginPath();figure.points.forEach(([x,y],i)=>ctx[i===0?"moveTo":"lineTo"](width/2+(x-cx)*scale,height/2-(y-cy)*scale));ctx.stroke();
  }
  canvas.hidden=false;
  note.textContent=safeFilename(file.name)+" · 已绘制 "+figures.length+" 个实体"+(omitted.size?"；已略过 "+[...omitted].map(([t,n])=>t+" × "+n).join("、"):"")+"。此预览仅供查看，文件未上传。";
}
