import type { SupportedStorage } from "@supabase/supabase-js";

const DB_NAME = "ancestor-atlas-auth";
const STORE_NAME = "kv";

interface KvBackend {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
}

/** Open the IndexedDB database lazily; caches the promise so concurrent calls share one connection. */
function createIdbBackend(): KvBackend | null {
  if (typeof indexedDB === "undefined") return null;

  let dbPromise: Promise<IDBDatabase> | null = null;

  const openDb = (): Promise<IDBDatabase> => {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onclose = () => {
          dbPromise = null;
        };
        resolve(db);
      };
      req.onerror = () => {
        dbPromise = null;
        reject(req.error ?? new Error("Failed to open IndexedDB"));
      };
      req.onblocked = () => {
        dbPromise = null;
        reject(new Error("IndexedDB open blocked"));
      };
    });
    return dbPromise;
  };

  return {
    async get(key) {
      const db = await openDb();
      return await new Promise<string | null>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const req = tx.objectStore(STORE_NAME).get(key);
        req.onsuccess = () => resolve(typeof req.result === "string" ? req.result : null);
        req.onerror = () => reject(req.error ?? new Error("IndexedDB get failed"));
      });
    },
    async set(key, value) {
      const db = await openDb();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).put(value, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error ?? new Error("IndexedDB put failed"));
        tx.onabort = () => reject(tx.error ?? new Error("IndexedDB put aborted"));
      });
    },
    async remove(key) {
      const db = await openDb();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).delete(key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error ?? new Error("IndexedDB delete failed"));
        tx.onabort = () => reject(tx.error ?? new Error("IndexedDB delete aborted"));
      });
    },
  };
}

function getSafeLocalStorage(): Storage | null {
  try {
    if (typeof window !== "undefined" && window.localStorage) return window.localStorage;
  } catch {
    // Blocked in strict private contexts.
  }
  return null;
}

export interface DurableStorageDeps {
  idb?: KvBackend | null;
  local?: Pick<Storage, "getItem" | "setItem" | "removeItem"> | null;
}

/**
 * Supabase auth storage backed by IndexedDB with a `localStorage` mirror/fallback.
 *
 * On Android Chrome (especially installed WebAPKs), `localStorage` writes are buffered in memory
 * and flushed lazily, so swiping the app closed right after sign-in can drop the session.
 * IndexedDB commits transactionally to disk before `setItem` resolves, while `localStorage`
 * preserves existing sessions (migrated on first read) and acts as a fallback if IndexedDB is blocked.
 */
export function createDurableAuthStorage(deps?: DurableStorageDeps): SupportedStorage {
  const idb = deps && "idb" in deps ? deps.idb : createIdbBackend();
  const local = deps && "local" in deps ? deps.local : getSafeLocalStorage();
  const memory = new Map<string, string>();

  const readLocal = (key: string): string | null => {
    try {
      return local?.getItem(key) ?? null;
    } catch {
      return null;
    }
  };

  const writeLocal = (key: string, value: string): void => {
    try {
      local?.setItem(key, value);
    } catch {
      // Quota or private-browsing error; non-fatal when IndexedDB or memory holds the value.
    }
  };

  const removeLocal = (key: string): void => {
    try {
      local?.removeItem(key);
    } catch {
      // Non-fatal.
    }
  };

  return {
    async getItem(key: string): Promise<string | null> {
      if (idb) {
        try {
          const fromIdb = await idb.get(key);
          if (fromIdb !== null) {
            if (readLocal(key) !== fromIdb) writeLocal(key, fromIdb);
            return fromIdb;
          }
        } catch {
          // Fall through to localStorage / memory.
        }
      }

      const fromLocal = readLocal(key);
      if (fromLocal !== null) {
        // Migrate pre-existing localStorage session into IndexedDB so future closes are durable.
        if (idb) {
          try {
            await idb.set(key, fromLocal);
          } catch {
            // Non-fatal.
          }
        }
        return fromLocal;
      }

      return memory.get(key) ?? null;
    },

    async setItem(key: string, value: string): Promise<void> {
      memory.set(key, value);
      writeLocal(key, value);
      if (idb) {
        try {
          await idb.set(key, value);
        } catch {
          // localStorage + memory still hold the value.
        }
      }
    },

    async removeItem(key: string): Promise<void> {
      memory.delete(key);
      removeLocal(key);
      if (idb) {
        try {
          await idb.remove(key);
        } catch {
          // Non-fatal.
        }
      }
    },
  };
}

export const authStorage: SupportedStorage = createDurableAuthStorage();

let persistenceRequested = false;

/**
 * Ask the browser (notably Android Chrome for installed PWAs) to mark origin storage as persistent
 * so site data is not evicted under storage pressure. Safe no-op when unsupported.
 */
export function requestPersistentStorage(): void {
  if (persistenceRequested) return;
  persistenceRequested = true;
  try {
    void navigator.storage?.persist?.().catch(() => {});
  } catch {
    // Unsupported or blocked.
  }
}
