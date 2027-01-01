import { sortStickyNotesNewestFirst } from "../src/geometry/sortStickyNotesNewestFirst";
import { createStickyNote } from "./fixtures";

describe("sortStickyNotesNewestFirst", () => {
  it("puts the latest createdAt first", () => {
    const older = createStickyNote({ id: "older", createdAt: 100 });
    const newer = createStickyNote({ id: "newer", createdAt: 200 });

    expect(
      sortStickyNotesNewestFirst([older, newer]).map((note) => note.id),
    ).toEqual(["newer", "older"]);
  });

  it("keeps relative order when createdAt is equal", () => {
    const first = createStickyNote({ id: "first", createdAt: 50 });
    const second = createStickyNote({ id: "second", createdAt: 50 });

    expect(
      sortStickyNotesNewestFirst([first, second]).map((note) => note.id),
    ).toEqual(["first", "second"]);
  });

  it("does not mutate the input array", () => {
    const older = createStickyNote({ id: "older", createdAt: 100 });
    const newer = createStickyNote({ id: "newer", createdAt: 200 });
    const input = [older, newer];

    sortStickyNotesNewestFirst(input);

    expect(input.map((note) => note.id)).toEqual(["older", "newer"]);
  });
});
