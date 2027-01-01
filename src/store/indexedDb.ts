import { openDB, type IDBPDatabase } from "idb";

import { normalizeStickyNote } from "../geometry/normalizeStickyNote";
import { sortStickyNotesNewestFirst } from "../geometry/sortStickyNotesNewestFirst";
import { STICKY_NOTE_ERROR } from "../model/constants";
import type { StickyNoteData } from "../model/types";
import { isQuotaError } from "../persistence/stickyNotesStorageError";

const STORE_NAME = "notes";
const DB_VERSION = 1;

export type StickyNoteRecord = StickyNoteData & { scopeId: string };

export class StickyNoteNotFoundError extends Error {
  constructor() {
    super(STICKY_NOTE_ERROR.notFound);
    this.name = "StickyNoteNotFoundError";
  }
}

export class StickyNotesQuotaError extends Error {
  constructor() {
    super(STICKY_NOTE_ERROR.quota);
    this.name = "StickyNotesQuotaError";
  }
}

export type StickyNotesStore = {
  list: (scopeId: string) => Promise<StickyNoteData[]>;
  put: (scopeId: string, note: StickyNoteData) => Promise<void>;
  delete: (scopeId: string, id: string) => Promise<void>;
  setVisibility: (
    scopeId: string,
    ids: readonly string[],
    visible: boolean,
  ) => Promise<void>;
};

const dbCache = new Map<string, Promise<IDBPDatabase>>();

function openNotesDb(databaseName: string): Promise<IDBPDatabase> {
  const cached = dbCache.get(databaseName);
  if (cached) return cached;

  const pending = openDB(databaseName, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("scopeId", "scopeId");
      }
    },
  });
  dbCache.set(databaseName, pending);
  return pending;
}

function toNote(record: StickyNoteRecord): StickyNoteData {
  const { scopeId: _scopeId, ...note } = record;
  return normalizeStickyNote(note);
}

async function withQuota<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (error) {
    if (isQuotaError(error)) {
      throw new StickyNotesQuotaError();
    }
    throw error;
  }
}

export function createStickyNotesStore(databaseName: string): StickyNotesStore {
  return {
    async list(scopeId: string) {
      const db = await openNotesDb(databaseName);
      const records = (await db.getAllFromIndex(
        STORE_NAME,
        "scopeId",
        scopeId,
      )) as StickyNoteRecord[];
      return sortStickyNotesNewestFirst(records.map(toNote));
    },

    async put(scopeId: string, note: StickyNoteData) {
      const record: StickyNoteRecord = { ...note, scopeId };
      await withQuota(async () => {
        const db = await openNotesDb(databaseName);
        await db.put(STORE_NAME, record);
      });
    },

    async delete(scopeId: string, id: string) {
      const db = await openNotesDb(databaseName);
      const existing = (await db.get(STORE_NAME, id)) as
        StickyNoteRecord | undefined;
      if (!existing || existing.scopeId !== scopeId) {
        return;
      }
      await db.delete(STORE_NAME, id);
    },

    async setVisibility(
      scopeId: string,
      ids: readonly string[],
      visible: boolean,
    ) {
      const db = await openNotesDb(databaseName);
      const updatedAt = Date.now();
      await withQuota(async () => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const store = tx.store;
        for (const id of ids) {
          const existing = (await store.get(id)) as
            StickyNoteRecord | undefined;
          if (!existing || existing.scopeId !== scopeId) continue;
          await store.put({ ...existing, visible, updatedAt });
        }
        await tx.done;
      });
    },
  };
}

/** Test-only: close cached connections so IndexedDB can be deleted between cases. */
export async function resetStickyNotesDbCacheForTests(): Promise<void> {
  const pending = [...dbCache.values()];
  dbCache.clear();
  await Promise.all(
    pending.map(async (open) => {
      try {
        const db = await open;
        db.close();
      } catch {
        // ignore failed opens
      }
    }),
  );
}
