import { createStickyNote } from './fixtures';
import { deleteIndexedDb } from './setup';
import {
  createStickyNotesStore,
  resetStickyNotesDbCacheForTests,
} from '../src/store/indexedDb';

describe('createStickyNotesStore', () => {
  beforeEach(async () => {
    await resetStickyNotesDbCacheForTests();
    await deleteIndexedDb('sticky-notes-test');
  });

  it('puts, lists, and deletes notes for one scope', async () => {
    const store = createStickyNotesStore('sticky-notes-test');
    const note = createStickyNote({
      id: 'note-a',
      content: 'hello',
      createdAt: 200,
    });

    await store.put('user-1', note);
    await expect(store.list('user-1')).resolves.toEqual([
      expect.objectContaining({ id: 'note-a', content: 'hello' }),
    ]);
    await expect(store.list('user-2')).resolves.toEqual([]);

    await store.delete('user-1', 'note-a');
    await expect(store.list('user-1')).resolves.toEqual([]);
  });

  it('does not delete a note that belongs to another scope', async () => {
    const store = createStickyNotesStore('sticky-notes-test');
    const note = createStickyNote({ id: 'note-b', content: 'kept' });
    await store.put('owner-a', note);

    await store.delete('owner-b', 'note-b');
    await expect(store.list('owner-a')).resolves.toEqual([
      expect.objectContaining({ id: 'note-b' }),
    ]);
  });

  it('updates visibility for listed ids in one scope', async () => {
    const store = createStickyNotesStore('sticky-notes-test');
    const first = createStickyNote({ id: 'one', visible: true, createdAt: 1 });
    const second = createStickyNote({ id: 'two', visible: true, createdAt: 2 });
    await store.put('scope', first);
    await store.put('scope', second);

    await store.setVisibility('scope', ['one', 'two'], false);
    const notes = await store.list('scope');
    expect(notes.every((note) => note.visible === false)).toBe(true);
  });
});
