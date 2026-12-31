import { act, renderHook, waitFor } from '@testing-library/react';

import { useStickyNotesController } from '../src/session/useStickyNotesController';
import { resetStickyNotesDbCacheForTests } from '../src/store/indexedDb';
import { resetStickyNotesWriteQueueForTests } from '../src/persistence/stickyNotesWriteQueue';
import { deleteIndexedDb } from './setup';

describe('useStickyNotesController', () => {
  beforeEach(async () => {
    resetStickyNotesWriteQueueForTests();
    await resetStickyNotesDbCacheForTests();
    await deleteIndexedDb('controller-test-db');
  });

  it('creates a note in IndexedDB and lists it after reload', async () => {
    const { result, unmount } = renderHook(() =>
      useStickyNotesController('controller-test-db', 'guest'),
    );

    await waitFor(() => {
      expect(result.current.notes).toEqual([]);
    });

    let createdId: string | null = null;
    await act(async () => {
      createdId = await result.current.addNote({ content: 'from idb' });
    });
    expect(createdId).toBeTruthy();
    expect(result.current.notes[0]?.content).toBe('from idb');

    unmount();
    await resetStickyNotesDbCacheForTests();

    const reloaded = renderHook(() =>
      useStickyNotesController('controller-test-db', 'guest'),
    );
    await waitFor(() => {
      expect(reloaded.result.current.notes[0]?.content).toBe('from idb');
    });
  });

  it('scopes notes so another partition does not see them', async () => {
    const first = renderHook(() =>
      useStickyNotesController('controller-test-db', 'a'),
    );
    await waitFor(() => {
      expect(first.result.current.notes).toEqual([]);
    });
    await act(async () => {
      await first.result.current.addNote({ content: 'private' });
    });
    first.unmount();
    await resetStickyNotesDbCacheForTests();

    const second = renderHook(() =>
      useStickyNotesController('controller-test-db', 'b'),
    );
    await waitFor(() => {
      expect(second.result.current.notes).toEqual([]);
    });
  });
});
