// @vitest-environment node
import { describe, expect, it } from "vitest";
import { parseInlineLinks } from "./inline-links";
import { createLandingDict } from "../i18n/dictionary";

describe("parseInlineLinks", () => {
  it("returns plain text untouched", () => {
    expect(parseInlineLinks("No links here.")).toEqual([
      { type: "text", text: "No links here." },
    ]);
  });

  it("splits links at any position in the sentence", () => {
    expect(
      parseInlineLinks("See [Licensing](/licensing) or [Discord](https://x.y)."),
    ).toEqual([
      { type: "text", text: "See " },
      { type: "link", label: "Licensing", href: "/licensing" },
      { type: "text", text: " or " },
      { type: "link", label: "Discord", href: "https://x.y" },
      { type: "text", text: "." },
    ]);
    expect(parseInlineLinks("[授权说明](/licensing)里写清楚了。")).toEqual([
      { type: "link", label: "授权说明", href: "/licensing" },
      { type: "text", text: "里写清楚了。" },
    ]);
  });
});

describe("local navigation", () => {
  it.each(["en", "zh-Hans", "ja", "ko"] as const)("keeps licensing and privacy reachable in %s", (locale) => {
    const footer = createLandingDict(locale, true).footer;
    const links = Object.values(footer.groups).flatMap(group => group.links.map(link => link.href));
    expect(links).toContain("/licensing");
    expect(links).toContain("/privacy");
    expect(links).not.toContain("/download");
  });
});
