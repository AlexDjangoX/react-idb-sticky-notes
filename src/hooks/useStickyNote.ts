import type React from "react";
import { useCallback, useRef, useState } from "react";

import { looksLikeMarkdown } from "../content/looksLikeMarkdown";
import { fitToViewport, moveNote, resizeNote, sameGeometry } from "../geometry";
import { STICKY_NOTE_CONTENT_MAX } from "../model/constants";
import type { StickyNoteData } from "../model/types";
import { useDrag } from "./useDrag";
import { useStickyNotePersist } from "./useStickyNotePersist";
import { useStickyNoteViewport } from "./useStickyNoteViewport";

const DRAG_THRESHOLD = 8;
const KEYBOARD_STEP = 10;

export function useStickyNote(
  note: StickyNoteData,
  onUpdate: (note: StickyNoteData) => Promise<boolean>,
) {
  const viewport = useStickyNoteViewport();
  const { content, editContent, save } = useStickyNotePersist(note, onUpdate);
  const [isEditing, setIsEditing] = useState(false);
  const pendingPasteRef = useRef<string | null>(null);

  const saveGeometry = ({ position, size }: StickyNoteData) => {
    if (sameGeometry(fitToViewport(note, viewport), { position, size })) {
      return;
    }
    save({ position, size });
  };

  const drag = useDrag({
    threshold: DRAG_THRESHOLD,
    keyboardStep: KEYBOARD_STEP,
    onDragEnd: (offset) => saveGeometry(moveNote(note, offset, viewport)),
  });
  const resize = useDrag({
    onDragEnd: (offset) => saveGeometry(resizeNote(note, offset, viewport)),
  });

  let localNote = fitToViewport(note, viewport);
  if (drag.isDragging) localNote = moveNote(note, drag.offset, viewport);
  if (resize.isDragging) localNote = resizeNote(note, resize.offset, viewport);

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value.slice(0, STICKY_NOTE_CONTENT_MAX);
    const pasted = pendingPasteRef.current;
    pendingPasteRef.current = null;
    const pastedMarkdown =
      pasted !== null &&
      (looksLikeMarkdown(pasted) || looksLikeMarkdown(value));
    setIsEditing(!pastedMarkdown);
    editContent(value);
  };

  const handleContentPaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    pendingPasteRef.current = e.clipboardData.getData("text/plain");
  };

  const handleContentBlur = () => {
    if (content.trim()) setIsEditing(false);
  };

  const handlePreviewContentChange = useCallback(
    (next: string) => save({ content: next.slice(0, STICKY_NOTE_CONTENT_MAX) }),
    [save],
  );

  return {
    localNote,
    content,
    isEditing,
    isDragging: drag.isDragging,
    dragHandleProps: drag.dragHandleProps,
    resizeHandleProps: resize.dragHandleProps,
    showContentPreview: !isEditing && Boolean(content.trim()),
    handleContentFocus: () => setIsEditing(true),
    handleContentBlur,
    handleContentPaste,
    handleContentChange,
    handlePreviewContentChange,
    handleColorChange: (color: string) => save({ color }),
    toggleContentEdit: () => setIsEditing(!isEditing),
  };
}
