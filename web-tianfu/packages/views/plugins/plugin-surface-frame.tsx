"use client";
import { wire } from "@tianfu/core/compat";


import { lazy, Suspense, useEffect, useId, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { pluginSurfaceLaunchOptions } from "@tianfu/core/plugins";
import type { Attachment, PluginInstallation, PluginSurface } from "@tianfu/core/types";
import { cn } from "@tianfu/ui/lib/utils";
import { useT } from "../i18n";
import { buildSurfaceFrameDocument, readThemeTokens } from "./surface-document";
import { createSurfaceBridge } from "./surface-bridge";

const NativeAttachmentCard = lazy(() => import("../editor/attachment").then(module => ({ default: module.Attachment })));
const DEFAULT_HEIGHT = 220;

interface PluginSurfaceFrameProps {
  wsId: string;
  installation: PluginInstallation;
  surface: PluginSurface;
  issueId?: string;
  className?: string;
}

/**
 * Mounts one plugin surface.
 *
 * This element is a TRUSTED wrapper. Its nested plugin iframe is the isolation
 * boundary and is always `sandbox="allow-scripts"` without
 * `allow-same-origin`; see buildSurfaceFrameDocument.
 */
export function PluginSurfaceFrame({ wsId, installation, surface, issueId, className }: PluginSurfaceFrameProps) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(DEFAULT_HEIGHT);
  const launchInstance = useId();
  const [selectedFile, setSelectedFile] = useState<{ issueId: string; file: Attachment } | null>(null);
  const cadAttachments = installation.enabled && installation.plugin_key === "com.tianfu.cad-studio" &&
    installation.granted_scopes.includes("issues:read") && installation.granted_scopes.includes("comments:read");


  // Every mounted frame gets its own launch. The artifact is immutable, but the
  // bridge proof is deliberately neither cacheable nor shareable.
  const { data: launch, isPending, isError } = useQuery(
    pluginSurfaceLaunchOptions(wsId, installation.id, surface.key, installation.package_version_id, launchInstance, issueId),
  );

  const surfaceDocument = useMemo(() => {
    if (!launch?.url || !launch.bridge_token) return null;
    try {
      return buildSurfaceFrameDocument({ url: launch.url, bridgeToken: launch.bridge_token });
    } catch {
      return null;
    }
  }, [launch?.url, launch?.bridge_token]);

  // Terminal state belongs to one rendered document on one issue. Comparing
  // the instance keeps an old failure/navigation from surviving a replacement
  // launch even though the new iframe is running normally.
  const surfaceInstance = useMemo(() => ({ issueId, surfaceDocument }), [issueId, surfaceDocument]);
  const [failedSurfaceInstance, setFailedSurfaceInstance] = useState<typeof surfaceInstance | null>(null);
  const [navigatedSurfaceInstance, setNavigatedSurfaceInstance] = useState<typeof surfaceInstance | null>(null);
  const failed = failedSurfaceInstance === surfaceInstance;
  const navigated = navigatedSurfaceInstance === surfaceInstance;

  // One bridge per rendered document. srcDoc changing reloads the frame — and
  // therefore restarts the guest's handshake — so the old bridge is finished:
  // close() is terminal, and reusing a closed one across a document change is
  // exactly how the panel ends up permanently blank.
  const bridge = useMemo(
    () => createSurfaceBridge({
      installationId: installation.id,
      bridgeToken: launch?.bridge_token ?? "",
      issueId,
      onResize: setHeight,
      onShowIssueAttachment: issueId && cadAttachments ? file => setSelectedFile({ issueId, file }) : undefined,
    }),
    [installation.id, launch?.bridge_token, issueId, cadAttachments],
  );

  // The listener is armed BEFORE srcdoc is assigned. That makes the guest-first
  // one-shot port transfer race-free without retries or a reusable token.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || !surfaceDocument) return () => bridge.close();
    const onMessage = (event: MessageEvent) => {
      const type = (event.data as { type?: string } | null)?.type;
      if (type !== wire.pluginSurfaceError &&
          type !== wire.pluginSurfaceNavigated &&
          type !== wire.pluginSurfaceNavigationBlocked) return;
      // Same window-identity rule as the bridge: without it any frame on the
      // page could light up the failure banner on every other panel.
      if (!frame.contentWindow || event.source !== frame.contentWindow) return;
      if (type === wire.pluginSurfaceError) setFailedSurfaceInstance(surfaceInstance);
      else setNavigatedSurfaceInstance(surfaceInstance);
    };
    // Terminal events and the bridge are both armed before srcdoc is assigned,
    // so even a first-line plugin failure or navigation cannot outrun the host.
    window.addEventListener("message", onMessage);
    bridge.connect(frame, readThemeTokens(anchorRef.current));
    frame.srcdoc = surfaceDocument;
    return () => {
      window.removeEventListener("message", onMessage);
      bridge.close();
      frame.removeAttribute("srcdoc");
    };
  }, [bridge, surfaceDocument, surfaceInstance]);

  useEffect(() => {
    if (navigated) bridge.close();
  }, [navigated, bridge]);

  if (navigated) {
    return (
      <div ref={anchorRef} className={cn("rounded-lg border border-surface-border px-4 py-3 text-caption text-muted-foreground", className)}>
        <PluginSurfaceNotice installation={installation} kind="navigated" />
      </div>
    );
  }

  if (!surfaceDocument) {
    return (
      <div ref={anchorRef} className={cn("rounded-lg border border-surface-border px-4 py-3 text-caption text-muted-foreground", className)}>
        {/* Three states share this box on purpose: still loading, the request
            failed, and the installed version carries no code for this surface.
            All three mean "nothing to render yet"; only the last is permanent,
            and none of them should show an empty frame the reader cannot act
            on. */}
        <PluginSurfaceNotice installation={installation} kind={isPending && !isError ? "loading" : "unavailable"} />
      </div>
    );
  }

  return (
    <div ref={anchorRef} className={cn("overflow-hidden rounded-lg border border-surface-border", className)}>
      {failed ? (
        <div className="px-4 py-3 text-caption text-muted-foreground">
          <PluginSurfaceNotice installation={installation} kind="failed" />
        </div>
      ) : null}
      <iframe
        // Keyed on the issue as well: a new bridge is created when issueId
        // changes, but an unchanged document would not reload, and the guest
        // stops announcing once answered — the fresh bridge would wait forever.
        key={`${installation.id}:${surface.key}:${issueId ?? ""}`}
        ref={frameRef}
        title={`${installation.name} — ${surface.name}`}
        // This is the host-authored wrapper, so same-origin is intentional. Its
        // nested plugin iframe remains opaque and owns no app credential.
        sandbox="allow-scripts allow-same-origin"
        className="w-full border-0 bg-transparent"
        style={{ height }}
      />
      {issueId && cadAttachments && selectedFile?.issueId === issueId ? (
        <div className="border-t border-surface-border p-3">
          <Suspense fallback={null}>
            <NativeAttachmentCard attachment={{ kind: "record", attachment: selectedFile.file }} layout="card" />
          </Suspense>
          <button type="button" className="mt-2 text-caption text-muted-foreground" onClick={() => setSelectedFile(null)}>收起附件</button>
        </div>
      ) : null}
    </div>
  );
}

function PluginSurfaceNotice({
  installation,
  kind,
}: {
  installation: PluginInstallation;
  kind: "unavailable" | "failed" | "loading" | "navigated";
}) {
  const { t } = useT("issues");
  if (kind === "failed") return <>{t(($) => $.plugins.surface_failed, { name: installation.name })}</>;
  if (kind === "loading") return <>{t(($) => $.plugins.surface_loading, { name: installation.name })}</>;
  if (kind === "navigated") return <>{t(($) => $.plugins.surface_navigated, { name: installation.name })}</>;
  return <>{t(($) => $.plugins.surface_unavailable, { name: installation.name })}</>;
}
