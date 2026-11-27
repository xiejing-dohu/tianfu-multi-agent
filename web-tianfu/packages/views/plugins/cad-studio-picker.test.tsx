import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CAD_WORKFLOWS, cadStudioHandoff, newCadStudioDraft, type CadStudioDraft } from "@tianfu/core/issues/stores/cad-studio-handoff";
import { CadStudioIssueEntry, CadStudioPicker } from "./cad-studio-picker";

const targets = vi.hoisted(() => [] as Array<{ installation: { plugin_key: string }; surface: { key: string; platforms: string[] } }>);
vi.mock("./plugin-modal-surface", () => ({
  usePluginModalSurfaces: () => targets,
  PluginModalSurface: ({ issueId }: { issueId: string }) => <div>原生面板 {issueId}</div>,
}));

function Composer({ available, initial }: { available: boolean; initial?: CadStudioDraft }) {
  const [draft, setDraft] = useState(initial);
  return (
    <>
      <CadStudioPicker available={available} draft={draft} onChange={setDraft} />
      <output>{draft ? cadStudioHandoff("图纸附件", draft, "manual") : "图纸附件"}</output>
    </>
  );
}

describe("CAD Studio in task assignment", () => {
  it("selects a workflow, passes the requested formats and removes only the plugin instructions", async () => {
    const user = userEvent.setup();
    render(<Composer available />);
    await user.click(screen.getByRole("button", { name: "任务插件" }));
    await user.click(screen.getByRole("checkbox", { name: "CAD Studio" }));
    const picker = screen.getByRole("combobox", { name: "CAD 功能" });
    for (const flow of CAD_WORKFLOWS) {
      expect(screen.getByRole("option", { name: flow.name + " · " + flow.description })).toBeInTheDocument();
      await user.selectOptions(picker, flow.id);
      expect(picker).toHaveAccessibleDescription(flow.description);
    }
    await user.selectOptions(picker, "engineering_drawing");
    await user.selectOptions(screen.getByRole("combobox", { name: "单位" }), "cm");
    await user.click(screen.getByRole("checkbox", { name: "SVG" }));
    const output = screen.getByRole("status");
    expect(output).toHaveTextContent("图纸附件");
    expect(output).toHaveTextContent("工作流：工程图 (engineering_drawing)");
    expect(output).toHaveTextContent("单位：cm");
    expect(output).toHaveTextContent("交付格式：SLDDRW / PDF / PNG / JSON / SVG");
    await user.click(screen.getByRole("checkbox", { name: "CAD Studio" }));
    expect(output).toHaveTextContent(/^图纸附件$/);
  });

  it("hides an unavailable plugin and lets the user explicitly clear a recovered selection", async () => {
    const user = userEvent.setup();
    const view = render(<Composer available={false} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    view.unmount();
    render(<Composer available={false} initial={newCadStudioDraft()} />);
    await user.click(screen.getByRole("button", { name: /CAD Studio/ }));
    expect(screen.getByText(/当前无法使用 CAD Studio/)).toBeVisible();
    await user.click(screen.getByRole("checkbox", { name: "CAD Studio" }));
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("opens the installed web modal on the selected issue", async () => {
    const user = userEvent.setup();
    const target = { installation: { plugin_key: "com.tianfu.cad-studio" }, surface: { key: "cad-studio", platforms: ["desktop"] } };
    targets.splice(0, targets.length, target);
    const view = render(<CadStudioIssueEntry issueId="issue-one" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    target.surface.platforms.push("web");
    view.rerender(<CadStudioIssueEntry issueId="issue-two" />);
    await user.click(screen.getByRole("button", { name: "CAD Studio" }));
    expect(screen.getByText("原生面板 issue-two")).toBeVisible();
  });
});
