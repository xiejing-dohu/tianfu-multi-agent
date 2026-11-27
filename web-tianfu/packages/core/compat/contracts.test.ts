import { describe, expect, it } from "vitest";
import { wire, channelMediaMarker, privateUrlQuery } from "./index";

describe("deployed client contracts", () => {
  it("recognizes the existing session, CSRF cookie, locale, and desktop callback", () => {
    expect([wire.token, wire.loggedIn, wire.csrf, wire.csrfSession, wire.localeCookie, wire.desktopScheme])
      .toEqual(["multica_token", "multica_logged_in", "multica_csrf", "multica_csrf_session", "multica-locale", "multica://"]);
  });

  it("preserves stored attachment markers and redacts private callback parameters", () => {
    expect("<!-- multica:channel-media:00000000-0000-0000-0000-000000000000 -->".replace(channelMediaMarker, "")).toBe("");
    expect("multica://auth/callback?token=fixture".replace(privateUrlQuery, "$1")).toBe("multica://auth/callback");
  });
});
