// @vitest-environment node
import { wire } from "@tianfu/core/compat";
import { beforeEach, describe, expect, it, vi } from "vitest";

async function loadSdk(port: MessagePort | null) {
  vi.resetModules();
  if (port) vi.stubGlobal(wire.pluginBridgePort, port);
  return import("@tianfu/plugin-sdk");
}

describe("surface SDK guest port", () => {
  beforeEach(() => vi.unstubAllGlobals());

  it("takes the guest-created bootstrap port and answers on it", async () => {
    const channel = new MessageChannel();
    const asked: unknown[] = [];
    channel.port2.onmessage = (event) => {
      asked.push(event.data);
      const request = event.data as { id: string };
      channel.port2.postMessage({ id: request.id, ok: true, status: 200, data: { workspace: {}, user: {}, config: {} } });
    };
    channel.port2.start();

    const { tianfu } = await loadSdk(channel.port1);
    await tianfu.context.get(true);

    expect(asked).toHaveLength(1);
    expect(asked[0]).toMatchObject({ kind: "action", method: "GET", path: "/context" });
    expect((globalThis as Record<string, unknown>)[wire.pluginBridgePort]).toBeUndefined();
  });

  it("applies theme events delivered before a plugin makes its first request", async () => {
    const style = { setProperty: vi.fn() };
    vi.stubGlobal("document", { documentElement: { style } });
    const channel = new MessageChannel();
    const { tianfu } = await loadSdk(channel.port1);
    channel.port2.postMessage({ kind: "theme", theme: { "--background": "black" } });

    await vi.waitFor(() => expect(style.setProperty).toHaveBeenCalledWith("--background", "black"));
    expect(typeof tianfu.ui.onThemeChange).toBe("function");
  });
});
