import { describe, expect, it } from "vitest";
import { createDurableAuthStorage } from "./storage";

function makeMemoryLocal(): Pick<Storage, "getItem" | "setItem" | "removeItem"> & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

function makeMemoryIdb() {
  const map = new Map<string, string>();
  return {
    map,
    async get(k: string) {
      return map.get(k) ?? null;
    },
    async set(k: string, v: string) {
      map.set(k, v);
    },
    async remove(k: string) {
      map.delete(k);
    },
  };
}

describe("createDurableAuthStorage", () => {
  it("writes to both IndexedDB and localStorage and removes from both", async () => {
    const idb = makeMemoryIdb();
    const local = makeMemoryLocal();
    const storage = createDurableAuthStorage({ idb, local });

    await storage.setItem("sb-token", '{"access_token":"abc"}');
    expect(idb.map.get("sb-token")).toBe('{"access_token":"abc"}');
    expect(local.map.get("sb-token")).toBe('{"access_token":"abc"}');
    expect(await storage.getItem("sb-token")).toBe('{"access_token":"abc"}');

    await storage.removeItem("sb-token");
    expect(idb.map.has("sb-token")).toBe(false);
    expect(local.map.has("sb-token")).toBe(false);
    expect(await storage.getItem("sb-token")).toBeNull();
  });

  it("recovers session from IndexedDB if localStorage write was lost on abrupt close", async () => {
    const idb = makeMemoryIdb();
    const local = makeMemoryLocal();
    idb.map.set("sb-token", '{"access_token":"durable"}');

    const storage = createDurableAuthStorage({ idb, local });
    expect(await storage.getItem("sb-token")).toBe('{"access_token":"durable"}');
    // Re-hydrates localStorage from IndexedDB.
    expect(local.map.get("sb-token")).toBe('{"access_token":"durable"}');
  });

  it("migrates pre-existing localStorage session into IndexedDB on first read", async () => {
    const idb = makeMemoryIdb();
    const local = makeMemoryLocal();
    local.map.set("sb-token", '{"access_token":"legacy"}');

    const storage = createDurableAuthStorage({ idb, local });
    expect(await storage.getItem("sb-token")).toBe('{"access_token":"legacy"}');
    expect(idb.map.get("sb-token")).toBe('{"access_token":"legacy"}');
  });

  it("falls back cleanly when IndexedDB fails or is unavailable", async () => {
    const brokenIdb = {
      async get() {
        throw new Error("IDB blocked");
      },
      async set() {
        throw new Error("IDB blocked");
      },
      async remove() {
        throw new Error("IDB blocked");
      },
    };
    const local = makeMemoryLocal();
    const storage = createDurableAuthStorage({ idb: brokenIdb, local });

    await storage.setItem("sb-token", "v1");
    expect(await storage.getItem("sb-token")).toBe("v1");
    await storage.removeItem("sb-token");
    expect(await storage.getItem("sb-token")).toBeNull();
  });

  it("falls back to in-memory storage when both IndexedDB and localStorage throw", async () => {
    const brokenLocal = {
      getItem() {
        throw new Error("denied");
      },
      setItem() {
        throw new Error("denied");
      },
      removeItem() {
        throw new Error("denied");
      },
    };
    const storage = createDurableAuthStorage({ idb: null, local: brokenLocal });

    await storage.setItem("sb-token", "mem-only");
    expect(await storage.getItem("sb-token")).toBe("mem-only");
    await storage.removeItem("sb-token");
    expect(await storage.getItem("sb-token")).toBeNull();
  });
});
