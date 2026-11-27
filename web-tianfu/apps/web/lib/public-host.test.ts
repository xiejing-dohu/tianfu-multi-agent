// @vitest-environment node
import { wire } from "@tianfu/core/compat";
import { describe, expect, it } from "vitest";

import { isOfficialMarketingHost } from "./public-host";

describe("isOfficialMarketingHost", () => {
  it.each([wire.publicHost, wire.publicWebHost, wire.publicHost.toUpperCase(), `${wire.publicHost}.`])(
    "recognizes %s as an official marketing host",
    (host) => {
      expect(isOfficialMarketingHost(host)).toBe(true);
    },
  );

  it.each([`app.${wire.publicHost}`, `api.${wire.publicHost}`, "localhost", "tianfu.test"])(
    "does not treat %s as the public marketing host",
    (host) => {
      expect(isOfficialMarketingHost(host)).toBe(false);
    },
  );
});
