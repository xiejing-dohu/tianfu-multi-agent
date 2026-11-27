import { describe, expect, it } from "vitest";
import { wire } from "@tianfu/core/compat";
import plugin, { tianfu, multica, TianfuPluginError, MulticaPluginError } from "@tianfu/plugin-sdk";

describe("plugin SDK compatibility", () => {
  it("exposes the same SDK singleton and error class to existing and new plugins", () => {
    expect(multica).toBe(tianfu);
    expect(plugin).toBe(tianfu);
    expect(MulticaPluginError).toBe(TianfuPluginError);
    expect(new MulticaPluginError(404, "missing").name).toBe("MulticaPluginError");
    expect(wire.pluginBridgeConnect).toBe("multica:plugin-bridge-connect");
    expect(wire.pluginInstallationHeader).toBe("X-Multica-Plugin-Installation");
  });
});
