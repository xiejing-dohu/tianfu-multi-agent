import workflows from "./cad-studio-workflows.json";

// The plugin and the issue composer share this on-wire Markdown contract.
// Keep the receipt ID stable across retries, mode switches and draft recovery.
export interface CadStudioDraft {
  packetId: string;
  workflow: string;
  units: string;
  revision: string;
  formats: string[];
  review: string;
}

export interface CadWorkflow {
  id: string;
  name: string;
  description: string;
  inputs: string[];
  formats: string[];
}

export const CAD_FORMATS = ["DXF", "DWG", "SVG", "PDF", "STEP", "STL", "SLDPRT", "SLDASM", "SLDDRW", "PNG", "CSV", "JSON"];
export const CAD_UNITS = ["mm", "cm", "m", "in"];
export const CAD_WORKFLOWS: CadWorkflow[] = workflows;

export function newCadStudioDraft(): CadStudioDraft {
  const flow = CAD_WORKFLOWS[0]!;
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return {
    packetId: Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(""),
    workflow: flow.id,
    units: "mm",
    revision: "A",
    formats: [...flow.formats],
    review: "核对关键尺寸、单位和输出文件，记录偏差及待确认项。",
  };
}

export function selectCadWorkflow(draft: CadStudioDraft, flow: CadWorkflow): CadStudioDraft {
  const previous = CAD_WORKFLOWS.find((item) => item.id === draft.workflow);
  const followsDefaults = previous?.formats.length === draft.formats.length
    && previous.formats.every((format) => draft.formats.includes(format));
  return { ...draft, workflow: flow.id, formats: followsDefaults ? [...flow.formats] : draft.formats };
}

export function cadStudioError(draft: CadStudioDraft): string | undefined {
  if (!CAD_WORKFLOWS.some((flow) => flow.id === draft.workflow)) return "请选择 CAD 功能。";
  if (!CAD_UNITS.includes(draft.units)) return "请选择绘图单位。";
  if (!draft.formats.length || !draft.formats.every((format) => CAD_FORMATS.includes(format))) return "请选择交付格式。";
  if (!draft.revision.trim()) return "请填写图纸版本。";
  if (!draft.review.trim()) return "请填写复核要求。";
  return undefined;
}

export function cadStudioHandoff(body: string, draft: CadStudioDraft | undefined, mode: "manual" | "agent"): string {
  if (!draft) return body;
  const error = cadStudioError(draft);
  if (error) throw new Error(error);
  const flow = CAD_WORKFLOWS.find((item) => item.id === draft.workflow)!;
  const heading = "## CAD Studio 绘图委托";
  const block = [
    heading, "", `CAD Studio 委托 · ${draft.packetId}`, "",
    `- 工作流：${flow.name} (${flow.id})`,
    `- 单位：${draft.units}`,
    `- 版本：${draft.revision.trim()}`,
    `- 交付格式：${draft.formats.join(" / ")}`,
    `- 复核要求：${draft.review.trim()}`, "",
    "请当前经办人使用 CAD Studio 技能执行，根据任务正文和附件核对输入，并提交本轮复核证据。" +
    `请将输出文件作为当前任务的评论附件交付，回件评论首行写 CAD Studio 回件 · ${draft.packetId}。`,
  ].join("\n");
  if (body.includes(block)) return body;
  if (/^CAD Studio 委托 · [0-9a-f]{16}\s*$/m.test(body)) {
    throw new Error("正文已有 CAD Studio 委托。请保留正文委托并取消插件选择，或移除正文中的旧委托。");
  }
  const filing = mode === "agent" ? "创建任务时，请将下方 CAD Studio 委托完整保留在任务描述中。" : "";
  return [body, filing, block].filter(Boolean).join("\n\n");
}
