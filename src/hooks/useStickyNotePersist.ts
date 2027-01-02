import { useCallback, useLayoutEffect, useRef, useState } from "react";

import { STICKY_CONTENT_PERSIST_DEBOUNCE_MS } from "../model/constants";
import type { StickyNoteData } from "../model/types";

type NoteChanges = Partial<
  Pick<StickyNoteData, "content" | "color" | "position" | "size">
>;

/**
 * Holds typed text until the user pauses, then saves it. Any other change is
 * saved at once and takes the pending text with it. If that save fails, the
 * typed text stays in the note and the next save tries again.
 */
export function useStickyNotePersist(
  note: StickyNoteData,
  onUpdate: (note: StickyNoteData) => Promise<boolean>,
) {
  const [draft, setDraft] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // Read by the timer and on unmount, after the render that scheduled them.
  const latestRef = useRef({
    note,
    onUpdate,
    draft: null as string | null,
    // Typed text in the latest save, until that save settles.
    saving: null as { text: string } | null,
  });

  useLayoutEffect(() => {
    latestRef.current.note = note;
    latestRef.current.onUpdate = onUpdate;
  }, [note, onUpdate]);

  const save = useCallback((changes: NoteChanges = {}) => {
    const latest = latestRef.current;
    clearTimeout(timerRef.current);
    const text = latest.draft ?? latest.saving?.text ?? null;
    const saving =
      text === null || changes.content !== undefined ? null : { text };
    latest.note = {
      ...latest.note,
      content: text ?? latest.note.content,
      ...changes,
    };
    latest.draft = null;
    latest.saving = saving;
    setDraft(null);

    // The owner of `onUpdate` reports failures and restores the stored note.
    const settle = (saved: boolean) => {
      if (!saving || latest.saving !== saving) return;
      latest.saving = null;
      if (saved || latest.draft !== null) return;
      latest.draft = saving.text;
      setDraft(saving.text);
    };
    latest.onUpdate(latest.note).then(settle, () => settle(false));
  }, []);

  const editContent = (content: string) => {
    latestRef.current.draft = content;
    setDraft(content);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(save, STICKY_CONTENT_PERSIST_DEBOUNCE_MS);
  };

  // A layout effect cleanup runs before the provider closes its session, so
  // text typed just before unmounting is still saved.
  useLayoutEffect(
    () => () => {
      if (latestRef.current.draft !== null) save();
    },
    [save],
  );

  return { content: draft ?? note.content, editContent, save };
}
