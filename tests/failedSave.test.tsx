import { fireEvent, screen, waitFor } from "@testing-library/react";
import { IDBObjectStore } from "fake-indexeddb";

import { StickyNotesQuotaError } from "../src/store/indexedDb";
import { createTestDatabase, findNote, typeInNote } from "./renderStickyNotes";

function fillStorage() {
  return vi.spyOn(IDBObjectStore.prototype, "put").mockImplementation(() => {
    throw new DOMException("Storage is full", "QuotaExceededError");
  });
}

async function renderNote() {
  const db = createTestDatabase();
  await db.seed({ content: "" });
  const onStorageError = vi.fn();
  const view = db.render({ onStorageError });
  await findNote();
  return { db, onStorageError, ...view };
}

describe("when saving fails", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("keeps the typed text and saves it with the next change", async () => {
    const { db, onStorageError } = await renderNote();
    const storage = fillStorage();

    typeInNote("Do not lose this");
    await waitFor(() => expect(onStorageError).toHaveBeenCalledOnce());
    expect((await db.stored())[0]?.content).toBe("");
    expect(screen.getByTestId("sticky-note-content")).toHaveValue(
      "Do not lose this",
    );

    storage.mockRestore();
    fireEvent.click(screen.getByTestId("sticky-note-color-2"));
    expect((await db.stored())[0]).toMatchObject({
      content: "Do not lose this",
      color: "blue",
    });
  });

  it("does not bring back older text over a newer save", async () => {
    const { db, onStorageError } = await renderNote();
    vi.spyOn(IDBObjectStore.prototype, "put").mockImplementationOnce(() => {
      throw new DOMException("Storage is full", "QuotaExceededError");
    });

    // Each color change sends the typed text off at once.
    typeInNote("Older");
    fireEvent.click(screen.getByTestId("sticky-note-color-2"));
    fireEvent.change(screen.getByTestId("sticky-note-content"), {
      target: { value: "Newer" },
    });
    fireEvent.click(screen.getByTestId("sticky-note-color-3"));

    await waitFor(() => expect(onStorageError).toHaveBeenCalledOnce());
    expect((await db.stored())[0]?.content).toBe("Newer");
    expect(screen.getByTestId("sticky-note-content")).toHaveValue("Newer");
  });

  it("reports a failed save of text flushed on unmount", async () => {
    const { onStorageError, unmount } = await renderNote();
    fillStorage();

    typeInNote("Last words");
    unmount();

    await waitFor(() =>
      expect(onStorageError).toHaveBeenCalledWith(
        expect.any(StickyNotesQuotaError),
      ),
    );
  });
});
