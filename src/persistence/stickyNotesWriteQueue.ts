const chains = new Map<string, Promise<unknown>>();
const deletedIds = new Set<string>();

function run(id: string, job: () => Promise<void>): Promise<void> {
  const previous = chains.get(id) ?? Promise.resolve();
  const next = previous.then(job, job);
  chains.set(
    id,
    next.then(
      () => undefined,
      () => undefined,
    ),
  );
  return next;
}

export function enqueueStickyNotePut(
  id: string,
  put: () => Promise<void>,
): Promise<void> {
  return run(id, async () => {
    if (deletedIds.has(id)) {
      return;
    }
    await put();
  });
}

export function enqueueStickyNoteDelete(
  id: string,
  del: () => Promise<void>,
): Promise<void> {
  return run(id, async () => {
    await del();
    deletedIds.add(id);
  });
}

export function enqueueStickyNoteAfterPending(
  ids: readonly string[],
  job: () => Promise<void>,
): Promise<void> {
  const unique = [...new Set(ids)];
  if (unique.length === 0) return job();

  let remaining = unique.length;
  let release!: () => void;
  const ready = new Promise<void>((resolve) => {
    release = resolve;
  });
  const shared = ready.then(job);

  for (const id of unique) {
    void run(id, async () => {
      remaining -= 1;
      if (remaining === 0) release();
      await shared;
    });
  }

  return shared;
}

export function resetStickyNotesWriteQueueForTests(): void {
  chains.clear();
  deletedIds.clear();
}
