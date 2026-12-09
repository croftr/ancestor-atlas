import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  _flushAnalyticsForTest,
  _resetAnalyticsForTest,
  attributionQuery,
  hashToPath,
  isAnalyticsDisabled,
  setAnalyticsDisabled,
  trackEvent,
  trackPageView,
} from "./analytics";

describe("hashToPath", () => {
  it("normalizes globe hashes and query params to /", () => {
    expect(hashToPath("")).toBe("/");
    expect(hashToPath("#")).toBe("/");
    expect(hashToPath("#/")).toBe("/");
    expect(hashToPath("#/?year=-4099&site=uruk")).toBe("/");
    expect(hashToPath("#/?year=-1799999&group=homo-erectus")).toBe("/");
  });

  it("normalizes views, browse items, and tours", () => {
    expect(hashToPath("#/timeline")).toBe("/timeline");
    expect(hashToPath("#/tours/")).toBe("/tours");
    expect(hashToPath("#/species/neanderthal")).toBe("/species/neanderthal");
    expect(hashToPath("#/tour/human-evolution")).toBe("/tour/human-evolution");
    expect(hashToPath("#/cities/gobekli%20tepe")).toBe("/cities/gobekli tepe");
  });
});

describe("attributionQuery", () => {
  it("keeps known UTM, ref, and click-ID params and strips sensitive/app params", () => {
    expect(attributionQuery("?utm_source=chatgpt.com")).toBe("?utm_source=chatgpt.com");
    expect(attributionQuery("?code=oauth-secret&utm_source=reddit&film=1&ref=hn")).toBe(
      "?utm_source=reddit&ref=hn",
    );
    expect(attributionQuery("?code=oauth-secret&error=access_denied")).toBe("");
    expect(attributionQuery("?year=-4099&site=uruk")).toBe("");
  });

  it("normalizes keys to lowercase and merges search + hash query without duplicates", () => {
    expect(attributionQuery("?UTM_SOURCE=Newsletter")).toBe("?utm_source=Newsletter");
    expect(attributionQuery("?utm_source=chatgpt.com", "?utm_source=other&utm_medium=llm&year=-1000")).toBe(
      "?utm_source=chatgpt.com&utm_medium=llm",
    );
  });
});

describe("Umami tracking", () => {
  let store: Map<string, string>;
  let sessionStore: Map<string, string>;
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    _resetAnalyticsForTest();
    store = new Map();
    sessionStore = new Map();
    fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ cache: "tok-123" }),
    });
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("window", {
      location: { hostname: "ancestoratlas.org", origin: "https://ancestoratlas.org", search: "", hash: "" },
      screen: { width: 1440, height: 900 },
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => store.set(k, v),
        removeItem: (k: string) => store.delete(k),
      },
      sessionStorage: {
        getItem: (k: string) => sessionStore.get(k) ?? null,
        setItem: (k: string, v: string) => sessionStore.set(k, v),
        removeItem: (k: string) => sessionStore.delete(k),
      },
    });
    vi.stubGlobal("navigator", { language: "en-GB" });
    vi.stubGlobal("document", { title: "Ancestor Atlas", referrer: "https://www.google.com/" });
  });

  it("deduplicates consecutive identical page views and persists x-umami-cache", async () => {
    trackPageView("#/?year=-1000");
    trackPageView("#/?year=-500");
    trackPageView("#/tours");
    await _flushAnalyticsForTest();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(store.get("umami.cache")).toBe("tok-123");
    // Second request carries the cached token from the first response
    expect(fetchMock.mock.calls[1][1].headers["x-umami-cache"]).toBe("tok-123");
  });

  it("includes attribution query params on the initial pageview only and omits OAuth/app params", async () => {
    window.location.search = "?utm_source=chatgpt.com&code=secret-token";
    trackPageView("#/?year=-1000");
    trackPageView("#/?year=-500");
    trackPageView("#/tours");
    await _flushAnalyticsForTest();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    const first = JSON.parse(fetchMock.mock.calls[0][1].body).payload;
    const second = JSON.parse(fetchMock.mock.calls[1][1].body).payload;
    expect(first.url).toBe("/?utm_source=chatgpt.com");
    expect(first.referrer).toBe("https://www.google.com/");
    expect(second.url).toBe("/tours");
    expect(second.referrer).toBe("/");
  });

  it("picks up attribution params appended inside the hash route", async () => {
    trackPageView("#/tours?utm_source=chatgpt.com");
    await _flushAnalyticsForTest();

    const first = JSON.parse(fetchMock.mock.calls[0][1].body).payload;
    expect(first.url).toBe("/tours?utm_source=chatgpt.com");
  });

  it("restores external referrer stashed by a /s/ share-page redirect", async () => {
    sessionStore.set("umami.referrer", "https://www.reddit.com/");
    vi.stubGlobal("document", {
      title: "Ancestor Atlas",
      referrer: "https://ancestoratlas.org/s/neanderthal",
    });

    trackPageView("#/?year=-40000&group=neanderthal");
    trackPageView("#/species/neanderthal");
    await _flushAnalyticsForTest();

    expect(sessionStore.has("umami.referrer")).toBe(false);
    const first = JSON.parse(fetchMock.mock.calls[0][1].body).payload;
    const second = JSON.parse(fetchMock.mock.calls[1][1].body).payload;
    expect(first.referrer).toBe("https://www.reddit.com/");
    expect(second.referrer).toBe("/");
  });

  it("preserves an empty stashed referrer from a direct /s/ share-page click", async () => {
    sessionStore.set("umami.referrer", "");
    vi.stubGlobal("document", {
      title: "Ancestor Atlas",
      referrer: "https://ancestoratlas.org/s/neanderthal",
    });

    trackPageView("#/?year=-40000");
    await _flushAnalyticsForTest();

    const first = JSON.parse(fetchMock.mock.calls[0][1].body).payload;
    expect(first.referrer).toBe("");
  });

  it("keeps the restored referrer if trackEvent runs before trackPageView", async () => {
    sessionStore.set("umami.referrer", "https://news.ycombinator.com/");
    vi.stubGlobal("document", {
      title: "Ancestor Atlas",
      referrer: "https://ancestoratlas.org/s/uruk",
    });

    trackEvent("narration_play", { entity: "uruk" });
    trackPageView("#/?site=uruk");
    await _flushAnalyticsForTest();

    const eventPayload = JSON.parse(fetchMock.mock.calls[0][1].body).payload;
    const pagePayload = JSON.parse(fetchMock.mock.calls[1][1].body).payload;
    expect(eventPayload.referrer).toBe("https://news.ycombinator.com/");
    expect(pagePayload.referrer).toBe("https://news.ycombinator.com/");
  });

  it("reuses persisted x-umami-cache across refreshes", async () => {
    store.set("umami.cache", "existing-tok");
    trackEvent("tour_start", { tour: "human-evolution", title: "Human evolution" });
    await _flushAnalyticsForTest();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://gateway.umami.is/api/send");
    expect(init.headers["x-umami-cache"]).toBe("existing-tok");
    const body = JSON.parse(init.body);
    expect(body.payload.name).toBe("tour_start");
    expect(body.payload.data).toEqual({ tour: "human-evolution", title: "Human evolution" });
  });

  it("does not send events on localhost", async () => {
    window.location.hostname = "localhost";
    trackPageView("#/tours");
    await _flushAnalyticsForTest();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("does not send events for automated webdriver browsers", async () => {
    vi.stubGlobal("navigator", { language: "en-GB", webdriver: true });
    trackPageView("#/tours");
    await _flushAnalyticsForTest();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("toggles browser opt-out via setAnalyticsDisabled", async () => {
    expect(isAnalyticsDisabled()).toBe(false);
    setAnalyticsDisabled(true);
    expect(isAnalyticsDisabled()).toBe(true);
    trackPageView("#/tours");
    await _flushAnalyticsForTest();
    expect(fetchMock).not.toHaveBeenCalled();

    setAnalyticsDisabled(false);
    expect(isAnalyticsDisabled()).toBe(false);
    trackPageView("#/tours");
    await _flushAnalyticsForTest();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
