import type { Ref } from 'react';

import { StickyNoteColorPicker } from './StickyNoteColorPicker';
import { StickyNoteToolbar } from './StickyNoteToolbar';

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
}: StickyNoteHeaderProps) {
  return (
    <div
      ref={dragHandleRef}
      className="flex cursor-grab touch-none items-center justify-between border-b border-gray-300 p-2 active:cursor-grabbing dark:border-gray-600"
    >
      <StickyNoteColorPicker
        selectedColor={selectedColor}
        onColorChange={onColorChange}
      />
      <StickyNoteToolbar
        content={content}
        hasContent={hasContent}
        showContentPreview={showContentPreview}
        isVisible={isVisible}
        onToggleContentEdit={onToggleContentEdit}
        onToggleVisibility={onToggleVisibility}
        onDelete={onDelete}
      />
    </div>
  );
}
