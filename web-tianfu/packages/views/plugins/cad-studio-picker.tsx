"use client";

import { useId, useState } from "react";
import { Plug } from "@tianfu/ui/icons";
import { Button } from "@tianfu/ui/components/ui/button";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@tianfu/ui/components/ui/popover";
import {
  CAD_FORMATS, CAD_UNITS, CAD_WORKFLOWS, cadStudioError, newCadStudioDraft, selectCadWorkflow,
  type CadStudioDraft,
} from "@tianfu/core/issues/stores/cad-studio-handoff";
import { PillButton } from "../common/pill-button";
import { PropRow } from "../common/prop-row";
import { isDesktopShell } from "../platform/local-directory";
import { PluginModalSurface, usePluginModalSurfaces } from "./plugin-modal-surface";

export function useCadStudioModal() {
  const platform = isDesktopShell() ? "desktop" : "web";
  return usePluginModalSurfaces().find(({ installation, surface }) =>
    installation.plugin_key === "com.tianfu.cad-studio" && surface.key === "cad-studio" &&
    (!surface.platforms?.length || surface.platforms.includes(platform)),
  );
}

export function CadStudioIssueEntry({ issueId }: { issueId: string }) {
  const target = useCadStudioModal();
  const [open, setOpen] = useState(false);
  if (!target) return null;
  return (
    <PropRow label="任务插件">
      <Button type="button" variant="ghost" size="xs" onClick={() => setOpen(true)}>
        <Plug aria-hidden="true" className="size-3.5" /> CAD Studio
      </Button>
      {open && <PluginModalSurface target={target} issueId={issueId} onOpenChange={setOpen} />}
    </PropRow>
  );
}

const controlClass = "mt-1 block h-8 w-full rounded-md border bg-background px-2 text-body text-foreground";

export function CadStudioPicker({
  available, draft, onChange,
}: {
  available: boolean;
  draft?: CadStudioDraft;
  onChange: (next: CadStudioDraft | undefined) => void;
}) {
  const helpId = useId();
  if (!available && !draft) return null;
  const selected = CAD_WORKFLOWS.find((item) => item.id === draft?.workflow);
  const error = draft && cadStudioError(draft);
  return (
    <Popover>
      <PopoverTrigger render={<PillButton className={draft ? "border-brand/40 text-brand" : undefined} />}>
        <Plug aria-hidden="true" className="size-3.5 shrink-0" />
        <span className="truncate">{draft ? `CAD Studio · ${selected?.name ?? "选择功能"}` : "任务插件"}</span>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 max-w-[calc(100vw-2rem)] max-h-[min(70dvh,var(--available-height))] overflow-y-auto p-3">
        <PopoverTitle>任务插件</PopoverTitle>
        <label className="flex cursor-pointer items-center gap-2 rounded-md border px-2.5 py-2">
          <input type="checkbox" checked={!!draft} disabled={!available && !draft}
            onChange={(event) => onChange(event.target.checked ? newCadStudioDraft() : undefined)} />
          <span className="font-medium">CAD Studio</span>
        </label>
        {draft && !available && <p role="status" className="text-caption text-destructive">当前无法使用 CAD Studio。可保留草稿重试，或取消勾选后继续。</p>}
        {draft && available && (
          <div className="space-y-3 text-caption">
            <label className="block">CAD 功能
              <select aria-describedby={helpId} className={controlClass} value={draft.workflow} onChange={(event) => {
                const workflow = CAD_WORKFLOWS.find((item) => item.id === event.target.value);
                if (workflow) onChange(selectCadWorkflow(draft, workflow));
              }}>
                {CAD_WORKFLOWS.map((flow) => <option key={flow.id} value={flow.id}>{flow.name} · {flow.description}</option>)}
              </select>
            </label>
            {selected && (
              <div className="space-y-1">
                <p id={helpId} aria-live="polite">{selected.description}</p>
                <p className="text-muted-foreground">请在任务正文或附件中注明{selected.inputs.join("、")}。</p>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <label>单位
                <select className={controlClass} value={draft.units} onChange={(event) => onChange({ ...draft, units: event.target.value })}>
                  {CAD_UNITS.map((unit) => <option key={unit}>{unit}</option>)}
                </select>
              </label>
              <label>图纸版本
                <input className={controlClass} maxLength={32} value={draft.revision}
                  onChange={(event) => onChange({ ...draft, revision: event.target.value })} />
              </label>
            </div>
            <fieldset>
              <legend className="mb-1">交付格式</legend>
              <div className="grid grid-cols-3 gap-1">
                {CAD_FORMATS.map((format) => (
                  <label key={format} className="flex cursor-pointer items-center gap-1.5 rounded px-1 py-1 hover:bg-accent">
                    <input type="checkbox" checked={draft.formats.includes(format)}
                      onChange={(event) => onChange({ ...draft, formats: event.target.checked
                        ? [...draft.formats, format] : draft.formats.filter((item) => item !== format) })} />
                    {format}
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="block">复核要求
              <input className={controlClass} maxLength={400} value={draft.review}
                onChange={(event) => onChange({ ...draft, review: event.target.value })} />
            </label>
            {error && <p role="status" className="text-destructive">{error}</p>}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
