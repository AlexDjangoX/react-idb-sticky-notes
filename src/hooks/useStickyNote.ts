import type React from "react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useDragDropMonitor, useDraggable } from "@dnd-kit/react";
import { flushSync } from "react-dom";

import type { UseStickyNoteOptions } from "../components/types";
import { looksLikeMarkdown } from "../content/looksLikeMarkdown";
import { clampStickyNoteToViewport } from "../geometry/clampStickyNotePosition";
import { computeStickyNoteSize } from "../geometry/computeStickyNoteSize";
import {
  isStickyNoteViewportReady,
  useStickyNoteViewport,
} from "./useStickyNoteViewport";
import {
  tryPointerCapture,
  tryReleasePointerCapture,
} from "../interaction/pointerCapture";
import {
  STICKY_CONTENT_PERSIST_DEBOUNCE_MS,
  STICKY_NOTE_CONTENT_MAX,
} from "../model/constants";
import type { StickyNoteData } from "../model/types";

type PendingGeometry = {
  position: StickyNoteData["position"];
  size: StickyNoteData["size"];
};

function displayedNote(
  note: StickyNoteData,
  viewport: { width: number; height: number },
): StickyNoteData {
  if (!isStickyNoteViewportReady(viewport)) return note;
  return clampStickyNoteToViewport(note, viewport);
}

function geometryMatches(
  note: StickyNoteData,
  geometry: PendingGeometry,
): boolean {
  return (
    note.position.left === geometry.position.left &&
    note.position.top === geometry.position.top &&
    note.size.width === geometry.size.width &&
    note.size.height === geometry.size.height
  );
}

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
  const resizeAbortRef = useRef<AbortController | null>(null);
  const pendingPasteRef = useRef<string | null>(null);
  const rafId = useRef(0);
  const contentPersistTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const contentPersistEpochRef = useRef(0);
  const noteRef = useRef(note);
  const contentDraftRef = useRef(contentDraft);
  const persistFlushRef = useRef<() => void>(() => undefined);

  useLayoutEffect(() => {
    noteRef.current = note;
  }, [note]);

  useLayoutEffect(() => {
    contentDraftRef.current = contentDraft;
  }, [contentDraft]);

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
    [onUpdate],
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

  const handleResizePointerDown = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();

      const handle = e.currentTarget;
      const pointerId = e.pointerId;
      tryPointerCapture(handle, pointerId);

      const startX = e.clientX;
      const startY = e.clientY;
      const displayed = displayedNote(noteWithDraft(), viewport);
      const baseWidth = displayed.size.width;
      const baseHeight = displayed.size.height;
      let finalWidth = baseWidth;
      let finalHeight = baseHeight;

      resizeAbortRef.current?.abort();
      const controller = new AbortController();
      resizeAbortRef.current = controller;
      const { signal } = controller;

      const onMove = (evt: PointerEvent) => {
        const { width: newWidth, height: newHeight } = computeStickyNoteSize(
          {
            size: { width: baseWidth, height: baseHeight },
            position: displayed.position,
          },
          { x: evt.clientX - startX, y: evt.clientY - startY },
          viewport,
        );
        finalWidth = newWidth;
        finalHeight = newHeight;
        cancelAnimationFrame(rafId.current);
        rafId.current = requestAnimationFrame(() => {
          setLiveResizeSize({ width: newWidth, height: newHeight });
        });
      };

      const onEnd = () => {
        controller.abort();
        resizeAbortRef.current = null;
        cancelAnimationFrame(rafId.current);
        tryReleasePointerCapture(handle, pointerId);

        cancelPendingContentDebounce();
        const base = noteWithDraft();
        const updated = displayedNote(
          { ...base, size: { width: finalWidth, height: finalHeight } },
          viewport,
        );

        flushSync(() => {
          setLiveResizeSize(null);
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
      };

      handle.addEventListener("pointermove", onMove, { signal });
      handle.addEventListener("pointerup", onEnd, { signal });
      handle.addEventListener("pointercancel", onEnd, { signal });
      handle.addEventListener("lostpointercapture", onEnd, { signal });
    },
    [cancelPendingContentDebounce, noteWithDraft, persistNoteChange, viewport],
  );

  useEffect(() => {
    return () => {
      resizeAbortRef.current?.abort();
      cancelAnimationFrame(rafId.current);
      persistFlushRef.current();
    };
  }, []);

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
    [cancelPendingContentDebounce, noteWithDraft, persistNoteChange],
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

  const renderedSize = localNote.size;

  return {
    localNote,
    isDragging,
    renderedSize,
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
