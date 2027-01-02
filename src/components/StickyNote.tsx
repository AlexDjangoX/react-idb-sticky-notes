import { memo, useState } from "react";

import { useMarkdownEngine } from "../content/useMarkdownEngine";
import { useStickyNote } from "../hooks/useStickyNote";
import { cn } from "../lib/cn";
import { STICKY_NOTE_SURFACE_CLASS } from "../model/constants";
import { stickyNoteColorClass } from "../model/noteColor";
import type { StickyNoteData } from "../model/types";
import { StickyNoteContentArea } from "./parts/StickyNoteContentArea";
import { StickyNoteHeader } from "./parts/StickyNoteHeader";
import { StickyNoteResizeHandle } from "./parts/StickyNoteResizeHandle";

type StickyNoteProps = {
  note: StickyNoteData;
  onUpdate: (updatedNote: StickyNoteData) => Promise<boolean>;
  onDelete: (id: string) => void;
  onToggleVisibility: (id: string) => void;
  onActivate?: (id: string) => void;
  isFocused?: boolean;
  exiting?: boolean;
};

export const StickyNote = memo(function StickyNote({
  note,
  onUpdate,
  onDelete,
  onToggleVisibility,
  onActivate,
  isFocused = false,
  exiting = false,
}: StickyNoteProps) {
  const activate = () => onActivate?.(note.id);
  const {
    localNote,
    content,
    isEditing,
    isDragging,
    dragHandleProps,
    resizeHandleProps,
    showContentPreview,
    handleContentFocus,
    handleContentBlur,
    handleContentPaste,
    handleContentChange,
    handlePreviewContentChange,
    handleColorChange,
    toggleContentEdit,
  } = useStickyNote(note, onUpdate);

  // Hold back a note that opens in preview until its Markdown can render.
  // Empty notes open in the editor at once and load the renderer meanwhile.
  const markdownLoading = useMarkdownEngine() === "loading";
  const [openedInPreview] = useState(showContentPreview);
  if (openedInPreview && markdownLoading) return null;

  return (
    <div
      data-testid="sticky-note"
      className={cn(
        "sticky-note risn:absolute risn:flex risn:flex-col",
        STICKY_NOTE_SURFACE_CLASS,
        stickyNoteColorClass(localNote.color),
        exiting && "sticky-note-exit",
        isFocused && "sticky-note-focused",
        isFocused &&
          "risn:ring-2 risn:ring-amber-400/70 risn:dark:ring-amber-500/50",
      )}
      onPointerDownCapture={activate}
      onClickCapture={activate}
      onFocusCapture={activate}
      style={{
        top: `${localNote.position.top}px`,
        left: `${localNote.position.left}px`,
        width: `${localNote.size.width}px`,
        height: `${localNote.size.height}px`,
        cursor: "default",
        pointerEvents: exiting ? "none" : "auto",
        ...(isDragging && !exiting ? { opacity: 0.85 } : {}),
      }}
    >
      <StickyNoteHeader
        dragHandleProps={dragHandleProps}
        isDragging={isDragging}
        color={localNote.color}
        content={content}
        showPreview={showContentPreview}
        onColorChange={handleColorChange}
        onToggleEdit={toggleContentEdit}
        onHide={() => onToggleVisibility(note.id)}
        onDelete={() => onDelete(note.id)}
      />
      <div
        data-testid="sticky-note-paper"
        className={cn(
          "risn:relative risn:flex risn:min-h-0 risn:flex-1 risn:flex-col",
          stickyNoteColorClass(localNote.color),
        )}
      >
        <StickyNoteContentArea
          content={content}
          showPreview={showContentPreview}
          autoFocus={isEditing}
          onFocus={handleContentFocus}
          onBlur={handleContentBlur}
          onPaste={handleContentPaste}
          onChange={handleContentChange}
          onPreviewContentChange={handlePreviewContentChange}
        />
        <StickyNoteResizeHandle resizeHandleProps={resizeHandleProps} />
      </div>
    </div>
  );
});
