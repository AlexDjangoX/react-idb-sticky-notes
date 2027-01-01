import type { Ref } from "react";

import { cn } from "../../lib/cn";
import { STICKY_NOTE_HEADER_CLASS } from "../../model/constants";
import { StickyNoteColorPicker } from "./StickyNoteColorPicker";
import { StickyNoteToolbar } from "./StickyNoteToolbar";

type StickyNoteHeaderProps = {
  dragHandleRef: Ref<HTMLDivElement>;
  selectedColor: string;
  content: string;
  hasContent: boolean;
  showContentPreview: boolean;
  isVisible: boolean;
  onColorChange: (color: string) => void;
  onToggleContentEdit: () => void;
  onToggleVisibility: () => void;
  onDelete: () => void;
  onActivate?: () => void;
};

export function StickyNoteHeader({
  dragHandleRef,
  selectedColor,
  content,
  hasContent,
  showContentPreview,
  isVisible,
  onColorChange,
  onToggleContentEdit,
  onToggleVisibility,
  onDelete,
  onActivate,
}: StickyNoteHeaderProps) {
  return (
    <div
      ref={dragHandleRef}
      data-testid="sticky-note-header"
      className={cn(
        STICKY_NOTE_HEADER_CLASS,
        "risn:shrink-0 risn:cursor-grab risn:touch-none risn:active:cursor-grabbing",
      )}
    >
      <StickyNoteColorPicker
        selectedColor={selectedColor}
        onColorChange={onColorChange}
        onActivate={onActivate}
      />
      <StickyNoteToolbar
        content={content}
        hasContent={hasContent}
        showContentPreview={showContentPreview}
        isVisible={isVisible}
        onToggleContentEdit={onToggleContentEdit}
        onToggleVisibility={onToggleVisibility}
        onDelete={onDelete}
        onActivate={onActivate}
      />
    </div>
  );
}
