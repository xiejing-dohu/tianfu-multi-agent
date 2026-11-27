import { wire } from "../compat";
import { describe, expect, it } from "vitest";
import { workspaceUrlHost } from "./workspace-url";

describe("workspaceUrlHost", () => {
  it("returns the host of a full app URL", () => {
    expect(workspaceUrlHost("https://tianfu.example.com")).toBe(
      "tianfu.example.com",
    );
  });

  it("ignores scheme, path, and trailing slash", () => {
    expect(workspaceUrlHost("https://tianfu.example.com/")).toBe(
      "tianfu.example.com",
    );
    expect(workspaceUrlHost("http://tianfu.example.com/app/onboarding")).toBe(
      "tianfu.example.com",
    );
  });

  it("preserves a non-default port", () => {
    expect(workspaceUrlHost("https://my.host:3000")).toBe("my.host:3000");
  });

  it("accepts a bare host without a scheme", () => {
    expect(workspaceUrlHost("tianfu.example.com")).toBe("tianfu.example.com");
    expect(workspaceUrlHost("tianfu.example.com/path")).toBe(
      "tianfu.example.com",
    );
  });

  it("falls back to the brand host when no app URL is configured", () => {
    expect(workspaceUrlHost("")).toBe(wire.publicHost);
    expect(workspaceUrlHost("   ")).toBe(wire.publicHost);
    expect(workspaceUrlHost(null)).toBe(wire.publicHost);
    expect(workspaceUrlHost(undefined)).toBe(wire.publicHost);
  });
});
