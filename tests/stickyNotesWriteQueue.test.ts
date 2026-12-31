import {
  enqueueStickyNoteAfterPending,
  enqueueStickyNoteDelete,
  enqueueStickyNotePut,
  resetStickyNotesWriteQueueForTests,
} from '../src/persistence/stickyNotesWriteQueue';

describe('stickyNotesWriteQueue', () => {
  beforeEach(() => {
    resetStickyNotesWriteQueueForTests();
  });

  it('runs delete after an in-flight put for the same id', async () => {
    const order: string[] = [];
    let resolvePut!: () => void;
    const putGate = new Promise<void>((resolve) => {
      resolvePut = resolve;
    });
    let putStarted!: () => void;
    const putStartedGate = new Promise<void>((resolve) => {
      putStarted = resolve;
    });

    const putPromise = enqueueStickyNotePut('note-1', async () => {
      order.push('put-start');
      putStarted();
      await putGate;
      order.push('put-end');
    });

    await putStartedGate;

    const deletePromise = enqueueStickyNoteDelete('note-1', async () => {
      order.push('delete');
    });

    resolvePut();
    await Promise.all([putPromise, deletePromise]);

    expect(order).toEqual(['put-start', 'put-end', 'delete']);
  });

  it('skips a put enqueued after delete was marked', async () => {
    const put = vi.fn(async () => undefined);
    const del = vi.fn(async () => undefined);

    await enqueueStickyNoteDelete('note-2', del);
    await enqueueStickyNotePut('note-2', put);

    expect(del).toHaveBeenCalledTimes(1);
    expect(put).not.toHaveBeenCalled();
  });

  it('a put queued before a failed delete still persists', async () => {
    let resolveHold!: () => void;
    const holdGate = new Promise<void>((resolve) => {
      resolveHold = resolve;
    });
    let holdStarted!: () => void;
    const holdStartedGate = new Promise<void>((resolve) => {
      holdStarted = resolve;
    });

    const hold = enqueueStickyNotePut(
      'note-save-then-fail-delete',
      async () => {
        holdStarted();
        await holdGate;
      },
    );
    await holdStartedGate;

    const put = vi.fn(async () => undefined);
    const putPromise = enqueueStickyNotePut('note-save-then-fail-delete', put);
    const deletePromise = enqueueStickyNoteDelete(
      'note-save-then-fail-delete',
      async () => {
        throw new Error('delete failed');
      },
    );

    resolveHold();
    await hold;
    await putPromise;
    await expect(deletePromise).rejects.toThrow('delete failed');
    expect(put).toHaveBeenCalledTimes(1);
  });

  it('shared after-pending job waits for every id then runs once', async () => {
    const order: string[] = [];
    let resolveSlow!: () => void;
    const slowGate = new Promise<void>((resolve) => {
      resolveSlow = resolve;
    });
    let slowStarted!: () => void;
    const slowStartedGate = new Promise<void>((resolve) => {
      slowStarted = resolve;
    });

    const slowPut = enqueueStickyNotePut('slow', async () => {
      order.push('slow-start');
      slowStarted();
      await slowGate;
      order.push('slow-end');
    });
    await slowStartedGate;
    await enqueueStickyNotePut('fast', async () => {
      order.push('fast');
    });

    const job = vi.fn(async () => {
      order.push('bulk');
    });
    const bulk = enqueueStickyNoteAfterPending(['slow', 'fast'], job);

    expect(job).not.toHaveBeenCalled();
    resolveSlow();
    await Promise.all([slowPut, bulk]);

    expect(job).toHaveBeenCalledTimes(1);
    expect(order).toEqual(['slow-start', 'fast', 'slow-end', 'bulk']);
  });

  it('unmarks deleted id when delete fails so later puts can run', async () => {
    const put = vi.fn(async () => undefined);

    await expect(
      enqueueStickyNoteDelete('note-3', async () => {
        throw new Error('delete failed');
      }),
    ).rejects.toThrow('delete failed');

    await enqueueStickyNotePut('note-3', put);
    expect(put).toHaveBeenCalledTimes(1);
  });
});
