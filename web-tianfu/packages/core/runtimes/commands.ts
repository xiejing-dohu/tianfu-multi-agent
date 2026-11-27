import { wire } from "../compat";
export const CLOUD_SERVER_URL = wire.cloudApiOrigin;
export const CLOUD_APP_URL = wire.cloudOrigin;

export function normalizeCommandURL(url: string | undefined): string {
  return url?.trim().replace(/\/+$/, "") ?? "";
}

export type DaemonSetupTarget = "cloud" | "self_host" | "unknown";
export type DaemonConfigStatus = "loading" | "ready" | "error";

export interface DaemonSetupConfig {
  status: DaemonConfigStatus;
  target: DaemonSetupTarget;
  serverUrl?: string;
  appUrl?: string;
}

export type DaemonCommands =
  | { status: "ready"; setupCmd: string; tokenCmd: string }
  | { status: "loading" | "error" | "unknown" | "incomplete" };

export function daemonCommands(config: DaemonSetupConfig): DaemonCommands {
  if (config.status !== "ready") return { status: config.status };

  if (config.target === "self_host") {
    const normalizedServerUrl = normalizeCommandURL(config.serverUrl);
    const normalizedAppUrl = normalizeCommandURL(config.appUrl);
    if (!normalizedServerUrl || !normalizedAppUrl) return { status: "incomplete" };
    return {
      status: "ready",
      setupCmd: `${wire.cliName} setup self-host --server-url ${normalizedServerUrl} --app-url ${normalizedAppUrl}`,
      tokenCmd: `${wire.cliName} config set server_url ${normalizedServerUrl}
${wire.cliName} config set app_url ${normalizedAppUrl}
${wire.cliName} login --token <YOUR_TOKEN>
${wire.cliName} daemon start`,
    };
  }

  // Empty URLs are also returned by misconfigured self-hosted servers.
  if (config.target !== "cloud") return { status: "unknown" };
  return {
    status: "ready",
    setupCmd: `${wire.cliName} setup`,
    tokenCmd: `${wire.cliName} config set server_url ${CLOUD_SERVER_URL}
${wire.cliName} config set app_url ${CLOUD_APP_URL}
${wire.cliName} login --token <YOUR_TOKEN>
${wire.cliName} daemon start`,
  };
}
