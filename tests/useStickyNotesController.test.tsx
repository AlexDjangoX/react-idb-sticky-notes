import { act, renderHook, waitFor } from "@testing-library/react";

import { useStickyNotesController } from "../src/session/useStickyNotesController";
import { resetStickyNotesDbCacheForTests } from "../src/store/indexedDb";
import { resetStickyNotesWriteQueueForTests } from "../src/persistence/stickyNotesWriteQueue";
import { deleteIndexedDb } from "./setup";

describe("useStickyNotesController", () => {
  beforeEach(async () => {
    resetStickyNotesWriteQueueForTests();
    await resetStickyNotesDbCacheForTests();
    await deleteIndexedDb("controller-test-db");
  });

  it("returns the current list from loadNotes", async () => {
    const { result } = renderHook(() =>
      useStickyNotesController("controller-test-db", "guest"),
    );

    let loaded: unknown;
    await act(async () => {
      loaded = await result.current.loadNotes();
    });
    expect(loaded).toEqual([]);
  });

  it("creates a note in IndexedDB and lists it after reload", async () => {
    const { result, unmount } = renderHook(() =>
      useStickyNotesController("controller-test-db", "guest"),
    );

    await waitFor(() => {
      expect(result.current.notes).toEqual([]);
    });

    let createdId: string | null = null;
    await act(async () => {
      createdId = await result.current.addNote({ content: "from idb" });
    });
    expect(createdId).toBeTruthy();
    expect(result.current.notes[0]?.content).toBe("from idb");

    unmount();
    await resetStickyNotesDbCacheForTests();

    const reloaded = renderHook(() =>
      useStickyNotesController("controller-test-db", "guest"),
    );
    await waitFor(() => {
      expect(reloaded.result.current.notes[0]?.content).toBe("from idb");
    });
  });

  it("scopes notes so another partition does not see them", async () => {
    const first = renderHook(() =>
      useStickyNotesController("controller-test-db", "a"),
    );
    await waitFor(() => {
      expect(first.result.current.notes).toEqual([]);
    });
    await act(async () => {
      await first.result.current.addNote({ content: "private" });
    });
    first.unmount();
    await resetStickyNotesDbCacheForTests();

    const second = renderHook(() =>
      useStickyNotesController("controller-test-db", "b"),
    );
    await waitFor(() => {
      expect(second.result.current.notes).toEqual([]);
    });
  });

  it("reports storage errors through onStorageError", async () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    const onStorageError = vi.fn();
    const store = {
      list: async () => {
        throw new Error("list failed");
      },
      put: async () => undefined,
      delete: async () => undefined,
      setVisibility: async () => undefined,
    };

    renderHook(() =>
      useStickyNotesController(
        "controller-test-db",
        "guest",
        store,
        onStorageError,
      ),
    );

    await waitFor(() => {
      expect(onStorageError).toHaveBeenCalledWith(
        expect.objectContaining({ message: "list failed" }),
      );
    });
    consoleError.mockRestore();
  });

  it("queues addNote before a following update of the same id", async () => {
    const order: string[] = [];
    let createdId = "";
    let releaseAdd!: () => void;
    const addGate = new Promise<void>((resolve) => {
      releaseAdd = resolve;
    });
    let addStarted!: () => void;
    const addStartedGate = new Promise<void>((resolve) => {
      addStarted = resolve;
    });

    const store = {
      list: async () => [],
      put: async (_scope: string, note: { id: string; content: string }) => {
        createdId = note.id;
        if (note.content === "first") {
          order.push("add-start");
          addStarted();
          await addGate;
          order.push("add-end");
        } else {
          order.push("update");
        }
      },
      delete: async () => undefined,
      setVisibility: async () => undefined,
    };

    const { result } = renderHook(() =>
      useStickyNotesController("controller-test-db", "guest", store),
    );
    await waitFor(() => {
      expect(result.current.notes).toEqual([]);
    });

    let addPromise!: Promise<string | null>;
    act(() => {
      addPromise = result.current.addNote({ content: "first" });
    });
    await addStartedGate;

    let updatePromise!: Promise<boolean>;
    act(() => {
      updatePromise = result.current.updateNote({
        id: createdId,
        content: "second",
        color: "yellow",
        position: { top: 0, left: 0 },
        size: { width: 200, height: 200 },
        visible: true,
        createdAt: 1,
        updatedAt: 1,
      });
    });

    releaseAdd();
    await act(async () => {
      await addPromise;
      await updatePromise;
    });

    expect(order).toEqual(["add-start", "add-end", "update"]);
  });

  it("queues deleteNote behind an in-flight addNote of the same id", async () => {
    const order: string[] = [];
    let createdId = "";
    let releaseAdd!: () => void;
    const addGate = new Promise<void>((resolve) => {
      releaseAdd = resolve;
    });
    let addStarted!: () => void;
    const addStartedGate = new Promise<void>((resolve) => {
      addStarted = resolve;
    });

    const store = {
      list: async () => [],
      put: async (_scope: string, note: { id: string }) => {
        createdId = note.id;
        order.push("add-start");
        addStarted();
        await addGate;
        order.push("add-end");
      },
      delete: async () => {
        order.push("delete");
      },
      setVisibility: async () => undefined,
    };

    const { result } = renderHook(() =>
      useStickyNotesController("controller-test-db", "guest", store),
    );
    await waitFor(() => {
      expect(result.current.notes).toEqual([]);
    });

    let addPromise!: Promise<string | null>;
    act(() => {
      addPromise = result.current.addNote({ content: "queued" });
    });
    await addStartedGate;

    let deletePromise!: Promise<void>;
    act(() => {
      deletePromise = result.current.deleteNote(createdId);
    });

    releaseAdd();
    await act(async () => {
      await addPromise;
      await deletePromise;
    });

    expect(order).toEqual(["add-start", "add-end", "delete"]);
  });
});
