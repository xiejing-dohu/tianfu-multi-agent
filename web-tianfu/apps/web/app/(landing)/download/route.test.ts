import { expect, it } from "vitest";
import { GET } from "./route";

it("returns a real HTTP 404 for retired installer links", async () => {
  const response = GET();
  expect(response.status).toBe(404);
  expect(response.headers.get("X-Robots-Tag")).toBe("noindex");
  expect(await response.text()).toContain("页面未找到");
});
