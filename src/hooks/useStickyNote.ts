import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDragDropMonitor, useDraggable } from "@dnd-kit/react";
import { flushSync } from "react-dom";

import type { UseStickyNoteOptions } from "../components/types";
import { looksLikeMarkdown } from "../content/looksLikeMarkdown";
import { STICKY_NOTE_CONTENT_MAX } from "../model/constants";
import {
  displayedNote,
  geometryMatches,
  type PendingGeometry,
} from "./stickyNoteGeometry";
import { useStickyNotePersist } from "./useStickyNotePersist";
import { useStickyNoteResize } from "./useStickyNoteResize";
import { useStickyNoteViewport } from "./useStickyNoteViewport";

export function useStickyNote({
  note,
  onUpdate,
  onDelete,
  onActivate,
}: UseStickyNoteOptions) {
  const viewport = useStickyNoteViewport();
  const [contentDraft, setContentDraft] = useState<string | null>(null);
  const [isEditingContent, setIsEditingContent] = useState(false);
  const [liveResizeSize, setLiveResizeSize] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [pendingGeometry, setPendingGeometry] =
    useState<PendingGeometry | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const pendingPasteRef = useRef<string | null>(null);

  const persist = useStickyNotePersist({
    note,
    contentDraft,
    setContentDraft,
    onUpdate,
  });
  const {
    contentDraftRef,
    noteWithDraft,
    persistNoteChange,
    cancelPendingContentDebounce,
    persistFlushRef,
    scheduleContentPersist,
  } = persist;

  if (contentDraft !== null && contentDraft === note.content) {
    setContentDraft(null);
  }
  if (pendingGeometry && geometryMatches(note, pendingGeometry)) {
    setPendingGeometry(null);
  }

  const content = contentDraft ?? note.content;
  const withPending = pendingGeometry
    ? { ...note, content, ...pendingGeometry }
    : { ...note, content };
  const sized = liveResizeSize
    ? { ...withPending, size: liveResizeSize }
    : withPending;
  const localNote = displayedNote(sized, viewport);

  const { ref, handleRef, isDragging } = useDraggable({
    id: note.id,
    data: { kind: "sticky-note" as const },
  });

  const { abortResize, handleResizePointerDown } = useStickyNoteResize({
    viewport,
    noteWithDraft,
    persistNoteChange,
    cancelPendingContentDebounce,
    setLiveResizeSize,
    setPendingGeometry,
  });

  useDragDropMonitor({
    onDragEnd(event) {
      if (event.canceled) return;

      const { source, transform } = event.operation;
      if (!source || String(source.id) !== note.id) return;

      cancelPendingContentDebounce();
      const base = noteWithDraft();
      const fromDisplay = displayedNote(base, viewport);
      const updated = displayedNote(
        {
          ...base,
          position: {
            left: fromDisplay.position.left + transform.x,
            top: fromDisplay.position.top + transform.y,
          },
        },
        viewport,
      );

      flushSync(() => {
        setPendingGeometry({
          position: updated.position,
          size: updated.size,
        });
      });

      void (async () => {
        try {
          const saved = await persistNoteChange(updated);
          if (!saved) setPendingGeometry(null);
        } catch {
          setPendingGeometry(null);
        }
      })();
    },
  });

  const setNoteRef = useCallback(
    (element: HTMLDivElement | null) => {
      ref(element);
    },
    [ref],
  );

  const abortResizeRef = useRef(abortResize);
  abortResizeRef.current = abortResize;

  useEffect(() => {
    return () => {
      abortResizeRef.current();
      persistFlushRef.current();
    };
  }, [persistFlushRef]);

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onActivate?.();
    const value = e.target.value.slice(0, STICKY_NOTE_CONTENT_MAX);
    const pasted = pendingPasteRef.current;
    pendingPasteRef.current = null;
    if (
      pasted !== null &&
      (looksLikeMarkdown(pasted) || looksLikeMarkdown(value))
    ) {
      setIsEditingContent(false);
    } else {
      setIsEditingContent(true);
    }

    contentDraftRef.current = value;
    setContentDraft(value);
    scheduleContentPersist();
  };

  const handleContentPaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    pendingPasteRef.current = e.clipboardData.getData("text/plain");
  };

  const handleContentBlur = () => {
    if ((contentDraft ?? note.content).trim()) {
      setIsEditingContent(false);
    }
  };

  const handleContentFocus = () => {
    onActivate?.();
    setIsEditingContent(true);
  };

  const handlePreviewContentChange = useCallback(
    (nextContent: string) => {
      cancelPendingContentDebounce();
      const value = nextContent.slice(0, STICKY_NOTE_CONTENT_MAX);
      flushSync(() => {
        contentDraftRef.current = value;
        setContentDraft(value);
      });
      void (async () => {
        try {
          await persistNoteChange({ ...noteWithDraft(), content: value });
        } catch {
          // persistNoteChange already restored the parent content.
        }
      })();
    },
    [
      cancelPendingContentDebounce,
      contentDraftRef,
      noteWithDraft,
      persistNoteChange,
    ],
  );

  const showContentPreview = !isEditingContent && Boolean(content.trim());

  const handleColorChange = (newColor: string) => {
    onActivate?.();
    cancelPendingContentDebounce();
    const updated = { ...noteWithDraft(), color: newColor };
    void (async () => {
      try {
        await persistNoteChange(updated);
      } catch {
        // persistNoteChange already restored the parent content.
      }
    })();
  };

  const handleDelete = () => onDelete(note.id);

  const toggleContentEdit = () => {
    onActivate?.();
    const nextEditing = !isEditingContent;
    flushSync(() => {
      setIsEditingContent(nextEditing);
    });
    if (nextEditing) {
      textareaRef.current?.focus();
    }
  };

  return {
    localNote,
    isDragging,
    renderedSize: localNote.size,
    handleRef,
    setNoteRef,
    showContentPreview,
    textareaRef,
    handleContentFocus,
    handleContentBlur,
    handleContentPaste,
    handleContentChange,
    handlePreviewContentChange,
    handleColorChange,
    handleDelete,
    toggleContentEdit,
    handleResizePointerDown,
  };
}
