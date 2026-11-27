// Run against a built ZIP: PLAYWRIGHT_MODULE can point to the host installation.
const assert=require("node:assert/strict");
const path=require("node:path");
const {execFileSync}=require("node:child_process");
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||"playwright");
const code=execFileSync(process.env.PYTHON||"python",["-c","import sys,zipfile;sys.stdout.buffer.write(zipfile.ZipFile(sys.argv[1]).read(sys.argv[2]))",path.join(__dirname,"dist",`tianfu-cad-studio-${require("./multica.plugin.json").version}.zip`),"ui/modal.js"],{encoding:"utf8"});
new Function(code);
const id="019b903a-04c1-7db5-adcc-83c381ec84a1",fileId="773122c3-408b-49de-99ea-7b181870df22";
const issue={id,identifier:"CAD-42",title:"机床安装板",description:"加工板 <img src=x onerror=alert(1)>",status:"todo",assignee_type:"agent",assignee_id:"assigned"};
let comments=[],native=[],opened=[];
const storage=new Map();
async function host(req) {
  function result(data){return {id:req.id,ok:true,data};}
  if(req.kind==="ui.issueAttachments")return result({files:native});
  if(req.kind==="ui.issueAttachment"){opened.push(req.fileId);return result({});}
  if(req.path==="/context")return result({issue,workspace:{id:"workspace"},config:{},user:{name:"reviewer"}});
  if(req.path==="/issues/"+id)return result(issue);
  if(req.path==="/issues/"+id+"/comments"){
    if(req.method==="GET")return result({comments});
    const row={id:"comment-"+comments.length,type:"comment",content:req.body.content};comments.push(row);return result(row);
  }
  if(req.path?.startsWith("/storage/workspace/")){
    if(req.method==="PUT"){storage.set(req.path,req.body.value);return result({});}
    return storage.has(req.path)?result({value:storage.get(req.path)}):{id:req.id,ok:false,status:404,error:"missing"};
  }
  throw Error("Unexpected "+req.kind+" "+req.path);
}
(async()=>{
 let debugPage;
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 try{
  const page=await browser.newPage(),errors=[];
  debugPage=page;page.setDefaultTimeout(5000);
  page.on("pageerror",e=>errors.push(e.message));
  await page.exposeFunction("cadHost",host);
  async function mount() {
    await page.goto("about:blank");
    await page.setContent('<div id="root"></div>');
    await page.evaluate(()=>{
      const ch=new MessageChannel();globalThis.__multicaPluginBridgePortV2=ch.port2;
      ch.port1.onmessage=async e=>{if(e.data.kind!=="ui.resize")ch.port1.postMessage(await window.cadHost(e.data));};
      ch.port1.start();ch.port1.postMessage({kind:"theme",theme:{},issueAttachments:true});
    });
    await page.addScriptTag({content:code});await page.locator("#flow").waitFor();
  }
  await mount();
  const catalog = require("../web-tianfu/packages/core/issues/stores/cad-studio-workflows.json");
  for (const flow of catalog) {
    await page.selectOption("#flow", flow.id);
    assert.equal(await page.locator("#flow option:checked").textContent(), flow.name + " · " + flow.description);
    assert.equal(await page.locator("#flow-help").innerText(), flow.description);
  }
  await page.selectOption("#flow", "draft_2d");
  await page.locator("#brief").fill("依据任务制造尺寸为 60 × 40 的安装板");
  await page.locator("#dimensions").fill("L60 W40，孔 Ø5 mm");
  await page.locator("#constraints").fill("净边距至少 5 mm");
  for(const box of await page.locator("input[name=format]").all())await box.setChecked(await box.inputValue()==="DXF");
  await page.locator("#publish").click();await page.getByText("委托已记录在本任务中。当前经办人可在任务运行时读取。").waitFor();
  assert.equal(comments.length,1);
  const packet=comments[0].content.split("\n")[0].split(" · ")[1];assert.match(packet,/^[a-f0-9]{16}$/);
  await page.locator("#publish").click();await page.waitForFunction(()=>!document.querySelector("[aria-busy=true]"));
  assert.equal(comments.length,1,"retry is idempotent");
  await mount();assert.equal(await page.locator("#dimensions").inputValue(),"L60 W40，孔 Ø5 mm");
  assert.equal(await page.locator("img").count(),0);
  await page.getByRole("button",{name:"交付校核"}).click();assert.equal(await page.locator("#signoff").isDisabled(),true);
  comments.push({id:"delivery",type:"comment",content:"CAD Studio 回件 · "+packet+"\n\n实测外形 60 × 40 毫米。\n!file[plate.dxf](/api/attachments/"+fileId+"/download)"});
  native.push({id:fileId,filename:"plate.dxf",comment_id:"delivery"});
  await page.getByRole("button",{name:"图纸与成果"}).click();await page.getByText("plate.dxf",{exact:true}).waitFor();
  await page.getByRole("button",{name:"打开附件卡片"}).click();await page.getByText("文件卡片已显示在工作台下方，可查看或下载。").waitFor();assert.deepEqual(opened,[fileId]);
  await page.getByText("本地 DXF 快览",{exact:true}).click();
  const dxf="0\nSECTION\n2\nENTITIES\n0\nLINE\n10\n0\n20\n0\n11\n60\n21\n40\n0\nCIRCLE\n10\n20\n20\n20\n40\n5\n0\nENDSEC\n0\nEOF\n";
  await page.locator("#dxf").setInputFiles({name:"plate.dxf",mimeType:"application/dxf",buffer:Buffer.from(dxf)});
  await page.getByText("已绘制 2 个实体",{exact:false}).waitFor();
  const hasLines=await page.locator("canvas").evaluate(el=>{const d=el.getContext("2d").getImageData(0,0,el.width,el.height).data;for(let i=0;i<d.length;i+=4)if(d[i]>90&&d[i+1]>160)return true;return false;});assert.ok(hasLines);
  await page.getByRole("button",{name:"交付校核"}).click();
  await page.locator("#review-note").waitFor();
  for(const box of await page.locator("[name=review]").all())await box.check();
  await page.locator("#review-note").fill("复核完成，外形和孔径符合委托。");
  await page.locator("#signoff").click();await page.getByText("已签收此批文件").waitFor();
  assert.equal(comments.filter(c=>c.content.startsWith("CAD Studio 签收")).length,1);
  await page.getByRole("button",{name:"绘图委托",exact:true}).click();await page.locator("#revision").fill("B");
  await page.locator("#save").click();await page.getByText("已保存此任务的草稿。").waitFor();
  await page.getByRole("button",{name:"交付校核"}).click();assert.ok(await page.locator("#signoff").isDisabled());
  storage.clear();comments=[];native=[];issue.description="委托背景\n\n## CAD Studio 绘图委托\n\nCAD Studio 委托 · 0011223344556677\n\n- 工作流：二维绘图 (draft_2d)\n- 单位：in\n- 版本：B\n- 交付格式：DXF / SVG\n- 复核要求：检查孔距";
  await mount();assert.equal(await page.locator("#units").inputValue(),"in");assert.equal(await page.locator("#brief").inputValue(),"委托背景");assert.ok(await page.locator('input[value="SVG"]').isChecked());
  assert.deepEqual(errors,[]);
  console.log("PASS: Chromium CAD workflow hydration, publish/retry, reload, file card, DXF geometry, bounded revision review and sign-off");
 } catch(error){console.error(await debugPage.locator("body").innerText());throw error;}finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
