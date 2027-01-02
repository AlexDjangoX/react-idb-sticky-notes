import { fireEvent, screen, waitFor } from "@testing-library/react";
import { useEffect, useState } from "react";

import { useStickyNotes } from "../src/session/stickyNotesContext";
import {
  createTestDatabase,
  drag,
  findNote,
  press,
  typeInNote,
} from "./renderStickyNotes";

async function seedTwoUsers() {
  const db = createTestDatabase();
  const alice = await db.seed({ id: "alice-note", content: "Alice" }, "alice");
  const bob = await db.seed({ id: "bob-note", content: "Bob" }, "bob");
  return { db, alice, bob };
}

const findRow = (id: string) =>
  screen.findByTestId(`sticky-notes-dock-row-${id}`);

function Counter() {
  const [count, setCount] = useState(0);
  return (
    <button type="button" onClick={() => setCount(count + 1)}>
      Count {count}
    </button>
  );
}

function SeedNote({ user }: { user: string }) {
  const { addNote } = useStickyNotes();
  useEffect(() => {
    void addNote({ content: `Hello ${user}` });
  }, [addNote, user]);
  return null;
}

describe("switching between users", () => {
  it("replaces the previous user's notes immediately", async () => {
    const { db } = await seedTwoUsers();
    const { switchScope } = db.render({ scopeId: "alice" });
    await findNote();

    switchScope("bob");
    expect(screen.queryByTestId("sticky-note")).not.toBeInTheDocument();

    await findRow("bob-note");
    expect(screen.getAllByTestId("sticky-note")).toHaveLength(1);
    expect(
      screen.queryByTestId("sticky-notes-dock-row-alice-note"),
    ).not.toBeInTheDocument();
  });

  it("keeps the host app's state", async () => {
    const { db } = await seedTwoUsers();
    const { switchScope } = db.render({
      scopeId: "alice",
      children: <Counter />,
    });
    fireEvent.click(screen.getByText("Count 0"));

    switchScope("bob");
    await findRow("bob-note");
    expect(screen.getByText("Count 1")).toBeInTheDocument();
  });

  it("saves unsaved text for the user who typed it", async () => {
    const { db, bob } = await seedTwoUsers();
    const { switchScope } = db.render({ scopeId: "alice" });
    await findNote();

    typeInNote("Alice was here");
    switchScope("bob");

    expect((await db.stored("alice"))[0]?.content).toBe("Alice was here");
    expect(await db.stored("bob")).toEqual([bob]);
  });

  it("saves unsaved text when the provider unmounts", async () => {
    const { db } = await seedTwoUsers();
    const { unmount } = db.render({ scopeId: "alice" });
    await findNote();

    typeInNote("Before signing out");
    unmount();

    expect((await db.stored("alice"))[0]?.content).toBe("Before signing out");
  });

  it.each([false, true])(
    "shows that text after switching away and back (strict: %s)",
    async (strict) => {
      const { db } = await seedTwoUsers();
      const { switchScope } = db.render({ scopeId: "alice", strict });
      await findNote();

      typeInNote("Still here");
      switchScope("bob");
      switchScope("alice");

      expect(
        await screen.findByTestId("sticky-notes-dock-preview-alice-note"),
      ).toHaveTextContent("Still here");
    },
  );

  it("saves a move for the current user only", async () => {
    const { db, bob } = await seedTwoUsers();
    db.render({ scopeId: "alice" });
    const { header } = await findNote();

    drag(header, 40, 0);

    expect((await db.stored("alice"))[0]?.position.left).toBe(140);
    expect(await db.stored("bob")).toEqual([bob]);
  });

  it("cancels a drag in progress", async () => {
    const { db, alice, bob } = await seedTwoUsers();
    const { switchScope } = db.render({ scopeId: "alice" });
    const { header } = await findNote();

    const gesture = press(header);
    gesture.move(40, 0);
    switchScope("bob");
    await findRow("bob-note");
    gesture.release(40, 0);

    expect((await findNote()).position()).toEqual(bob.position);
    expect(await db.stored("alice")).toEqual([alice]);
    expect(await db.stored("bob")).toEqual([bob]);
  });

  it("adds notes from a host effect to the new user", async () => {
    const db = createTestDatabase();
    const { switchScope } = db.render({
      scopeId: "alice",
      children: <SeedNote user="alice" />,
    });
    await findNote();

    switchScope("bob", <SeedNote user="bob" />);

    await waitFor(async () => {
      expect((await db.stored("bob")).map((note) => note.content)).toEqual([
        "Hello bob",
      ]);
    });
    expect((await db.stored("alice")).map((note) => note.content)).toEqual([
      "Hello alice",
    ]);
  });
});
