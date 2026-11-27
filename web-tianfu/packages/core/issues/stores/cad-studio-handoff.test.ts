import { describe, expect, it } from "vitest";
import { CAD_WORKFLOWS, cadStudioHandoff, newCadStudioDraft, selectCadWorkflow } from "./cad-studio-handoff";

describe("CAD Studio issue handoff", () => {
  const body = "检查孔距 40 mm\n\n!file[图纸.dxf](/api/attachments/example/download)";
  it("preserves ordinary descriptions and prompts", () => {
    expect(cadStudioHandoff(body, undefined, "manual")).toBe(body);
    expect(cadStudioHandoff(body, undefined, "agent")).toBe(body);
  });
  it("keeps the assignee's instructions and attachment markdown with a stable receipt", () => {
    const draft = { ...newCadStudioDraft(), units: "in", revision: "B", formats: ["SVG", "DXF"], review: "核对孔距" };
    const result = cadStudioHandoff(body, draft, "manual");
    expect(result).toContain(body);
    expect(result).toContain(`CAD Studio 委托 · ${draft.packetId}`);
    expect(result).toContain(`CAD Studio 回件 · ${draft.packetId}`);
    expect(result).toContain("- 单位：in\n- 版本：B\n- 交付格式：SVG / DXF\n- 复核要求：核对孔距");
    expect(cadStudioHandoff(result, draft, "manual")).toBe(result);
    expect(cadStudioHandoff(body, draft, "agent")).toContain("完整保留在任务描述中");
    expect(() => cadStudioHandoff(result, { ...draft, units: "mm" }, "manual")).toThrow("正文已有");
  });
  it("keeps custom formats when switching functions and refreshes untouched defaults", () => {
    const draft = newCadStudioDraft();
    const drawing = CAD_WORKFLOWS.find((item) => item.id === "engineering_drawing")!;
    expect(selectCadWorkflow(draft, drawing).formats).toEqual(drawing.formats);
    expect(selectCadWorkflow({ ...draft, formats: ["SVG"] }, drawing).formats).toEqual(["SVG"]);
    expect(() => cadStudioHandoff("", { ...draft, formats: [] }, "manual")).toThrow("交付格式");
  });
});
