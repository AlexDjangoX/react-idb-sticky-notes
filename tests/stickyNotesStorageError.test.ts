import { isBenignStickyNotesAbortError } from "../src/persistence/stickyNotesStorageError";

describe("isBenignStickyNotesAbortError", () => {
  it("returns true for AbortError", () => {
    expect(
      isBenignStickyNotesAbortError(
        new DOMException("The operation was aborted", "AbortError"),
      ),
    ).toBe(true);
  });

  it("returns false for generic Error", () => {
    expect(isBenignStickyNotesAbortError(new Error("quota exceeded"))).toBe(
      false,
    );
  });

  it("returns false for QuotaExceededError", () => {
    expect(
      isBenignStickyNotesAbortError(
        new DOMException("quota", "QuotaExceededError"),
      ),
    ).toBe(false);
  });

  it("returns false for non-error values", () => {
    expect(isBenignStickyNotesAbortError("aborted")).toBe(false);
    expect(isBenignStickyNotesAbortError(null)).toBe(false);
  });
});
