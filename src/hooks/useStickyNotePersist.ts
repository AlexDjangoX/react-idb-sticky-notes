import {
  useCallback,
  useLayoutEffect,
  useRef,
  type Dispatch,
  type SetStateAction,
} from "react";

import { STICKY_CONTENT_PERSIST_DEBOUNCE_MS } from "../model/constants";
import type { StickyNoteData } from "../model/types";

type UseStickyNotePersistOptions = {
  note: StickyNoteData;
  contentDraft: string | null;
  setContentDraft: Dispatch<SetStateAction<string | null>>;
  onUpdate: (updated: StickyNoteData) => Promise<boolean>;
};

export function useStickyNotePersist({
  note,
  contentDraft,
  setContentDraft,
  onUpdate,
}: UseStickyNotePersistOptions) {
  const noteRef = useRef(note);
  const contentDraftRef = useRef(contentDraft);
  const contentPersistTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const contentPersistEpochRef = useRef(0);
  const persistFlushRef = useRef<() => void>(() => undefined);

  useLayoutEffect(() => {
    noteRef.current = note;
  }, [note]);

  useLayoutEffect(() => {
    contentDraftRef.current = contentDraft;
  }, [contentDraft]);

  const noteWithDraft = useCallback(
    (): StickyNoteData => ({
      ...noteRef.current,
      content: contentDraftRef.current ?? noteRef.current.content,
    }),
    [],
  );

  const cancelPendingContentDebounce = useCallback(() => {
    if (contentPersistTimerRef.current) {
      clearTimeout(contentPersistTimerRef.current);
      contentPersistTimerRef.current = null;
      contentPersistEpochRef.current += 1;
    }
  }, []);

  const persistNoteChange = useCallback(
    async (updated: StickyNoteData) => {
      try {
        const saved = await onUpdate(updated);
        if (!saved && contentDraftRef.current === updated.content) {
          setContentDraft(null);
        }
        return saved;
      } catch (error) {
        if (contentDraftRef.current === updated.content) {
          setContentDraft(null);
        }
        throw error;
      }
    },
    [onUpdate, setContentDraft],
  );

  const flushPendingContentPersist = useCallback(() => {
    if (!contentPersistTimerRef.current) return;

    clearTimeout(contentPersistTimerRef.current);
    contentPersistTimerRef.current = null;

    const epoch = contentPersistEpochRef.current;
    void (async () => {
      try {
        await persistNoteChange(noteWithDraft());
      } catch {
        // persistNoteChange already restored the parent content.
      } finally {
        if (contentPersistEpochRef.current === epoch) {
          contentPersistTimerRef.current = null;
        }
      }
    })();
  }, [noteWithDraft, persistNoteChange]);

  persistFlushRef.current = flushPendingContentPersist;

  const scheduleContentPersist = useCallback(() => {
    const epoch = ++contentPersistEpochRef.current;
    if (contentPersistTimerRef.current) {
      clearTimeout(contentPersistTimerRef.current);
    }
    contentPersistTimerRef.current = setTimeout(() => {
      contentPersistTimerRef.current = null;
      void (async () => {
        try {
          await persistNoteChange(noteWithDraft());
        } catch {
          // persistNoteChange already restored the parent content.
        } finally {
          if (contentPersistEpochRef.current === epoch) {
            contentPersistTimerRef.current = null;
          }
        }
      })();
    }, STICKY_CONTENT_PERSIST_DEBOUNCE_MS);
  }, [noteWithDraft, persistNoteChange]);

  return {
    contentDraftRef,
    noteWithDraft,
    persistNoteChange,
    cancelPendingContentDebounce,
    persistFlushRef,
    scheduleContentPersist,
  };
}
