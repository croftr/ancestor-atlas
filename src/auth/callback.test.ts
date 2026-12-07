import { describe, expect, it } from "vitest";
import { readAuthCallback, stripAuthParams } from "./callback";

describe("auth PKCE callback helpers", () => {
  it("reads code and error parameters from the query string", () => {
    expect(readAuthCallback("?code=abc-123")).toEqual({ code: "abc-123", error: null });
    expect(readAuthCallback("?error=access_denied&error_description=Email+link+expired")).toEqual({
      code: null,
      error: "Email link expired",
    });
    expect(readAuthCallback("?error=server_error")).toEqual({ code: null, error: "server_error" });
    expect(readAuthCallback("")).toEqual({ code: null, error: null });
  });

  it("strips auth query params while preserving hash routes and unrelated params", () => {
    const url = new URL("https://ancestoratlas.org/?code=xyz&foo=1#/species/homo-sapiens");
    expect(stripAuthParams(url)).toBe("/?foo=1#/species/homo-sapiens");

    const errUrl = new URL("https://ancestoratlas.org/?error=access_denied&error_code=otp_expired&error_description=Expired#/news");
    expect(stripAuthParams(errUrl)).toBe("/#/news");

    const plainUrl = new URL("https://ancestoratlas.org/?code=xyz");
    expect(stripAuthParams(plainUrl)).toBe("/");
  });
});
