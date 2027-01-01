import { useStickyNote } from "../hooks/useStickyNote";
import { cn } from "../lib/cn";
import { STICKY_NOTE_SURFACE_CLASS } from "../model/constants";
import { stickyNoteColorClass } from "../model/noteColor";
import { StickyNoteContentArea } from "./parts/StickyNoteContentArea";
import { StickyNoteHeader } from "./parts/StickyNoteHeader";
import { StickyNoteResizeHandle } from "./parts/StickyNoteResizeHandle";
import type { StickyNoteProps } from "./types";

function isStickyNoteInteractiveTarget(target: EventTarget | null): boolean {
  return (
    target instanceof Element &&
    Boolean(
      target.closest(
        "input, button, a, textarea, select, label, [role='button']",
      ),
    )
  );
}

export function StickyNote({
  note,
  onUpdate,
  onDelete,
  onToggleVisibility,
  onActivate,
  isFocused = false,
  stackZIndex,
  exiting = false,
}: StickyNoteProps) {
  const activate = () => onActivate?.(note.id);
  const {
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
  } = useStickyNote({
    note,
    onUpdate,
    onDelete,
    onActivate: activate,
  });

  return (
    <div
      ref={setNoteRef}
      data-testid="sticky-note"
      className={cn(
        "sticky-note risn:absolute risn:flex risn:flex-col",
        STICKY_NOTE_SURFACE_CLASS,
        stickyNoteColorClass(localNote.color),
        exiting && "sticky-note-exit",
        isFocused &&
          "risn:ring-2 risn:ring-amber-400/70 risn:dark:ring-amber-500/50",
      )}
      onPointerDown={(event) => {
        if (isStickyNoteInteractiveTarget(event.target)) return;
        activate();
      }}
      style={{
        top: `${localNote.position.top}px`,
        left: `${localNote.position.left}px`,
        width: `${renderedSize.width}px`,
        height: `${renderedSize.height}px`,
        cursor: "default",
        pointerEvents: exiting ? "none" : "auto",
        ...(isDragging && !exiting ? { opacity: 0.85 } : {}),
        ...(stackZIndex !== undefined ? { zIndex: stackZIndex } : {}),
      }}
    >
      <StickyNoteHeader
        dragHandleRef={handleRef}
        selectedColor={localNote.color}
        content={localNote.content}
        hasContent={Boolean(localNote.content.trim())}
        showContentPreview={showContentPreview}
        isVisible={localNote.visible}
        onColorChange={handleColorChange}
        onToggleContentEdit={toggleContentEdit}
        onToggleVisibility={onToggleVisibility}
        onDelete={handleDelete}
        onActivate={activate}
      />
      <div
        data-testid="sticky-note-paper"
        className={cn(
          "risn:relative risn:flex risn:min-h-0 risn:flex-1 risn:flex-col",
          stickyNoteColorClass(localNote.color),
        )}
      >
        <StickyNoteContentArea
          content={localNote.content}
          showPreview={showContentPreview}
          textareaRef={textareaRef}
          onFocus={handleContentFocus}
          onBlur={handleContentBlur}
          onPaste={handleContentPaste}
          onChange={handleContentChange}
          onPreviewContentChange={handlePreviewContentChange}
        />
        <StickyNoteResizeHandle onPointerDown={handleResizePointerDown} />
      </div>
    </div>
  );
}
