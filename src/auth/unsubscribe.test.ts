import { describe, expect, it, vi } from "vitest";
import { handleUnsubscribe, type UnsubscribeDeps } from "../../api/unsubscribe";

const TOKEN = "11111111-2222-3333-4444-555555555555";

describe("/api/unsubscribe", () => {
  it("rejects missing or non-UUID tokens", async () => {
    const deps: UnsubscribeDeps = { unsubscribeByToken: vi.fn() };
    const res = await handleUnsubscribe(new Request("https://ancestoratlas.org/api/unsubscribe?token=bad"), deps);
    expect(res.status).toBe(400);
    expect(deps.unsubscribeByToken).not.toHaveBeenCalled();
  });

  it("unsubscribes and renders HTML confirmation on GET", async () => {
    const deps: UnsubscribeDeps = {
      unsubscribeByToken: vi.fn().mockResolvedValue({ found: true, error: null }),
    };
    const res = await handleUnsubscribe(
      new Request(`https://ancestoratlas.org/api/unsubscribe?token=${TOKEN}`),
      deps,
    );
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/html");
    expect(await res.text()).toContain("Unsubscribed");
    expect(deps.unsubscribeByToken).toHaveBeenCalledWith(TOKEN);
  });

  it("supports RFC 8058 one-click POST unsubscribe", async () => {
    const deps: UnsubscribeDeps = {
      unsubscribeByToken: vi.fn().mockResolvedValue({ found: true, error: null }),
    };
    const res = await handleUnsubscribe(
      new Request(`https://ancestoratlas.org/api/unsubscribe?token=${TOKEN}`, { method: "POST" }),
      deps,
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
  });

  it("returns 404 when the token does not match any profile", async () => {
    const deps: UnsubscribeDeps = {
      unsubscribeByToken: vi.fn().mockResolvedValue({ found: false, error: null }),
    };
    const res = await handleUnsubscribe(
      new Request(`https://ancestoratlas.org/api/unsubscribe?token=${TOKEN}`),
      deps,
    );
    expect(res.status).toBe(404);
  });
});
