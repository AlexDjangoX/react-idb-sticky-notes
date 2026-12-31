import type { Ref } from 'react';

import { cn } from '../../lib/cn';
import { STICKY_CHROME_HEADER_CLASS } from '../../model/constants';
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
      data-testid="sticky-note-header"
      className={cn(
        STICKY_CHROME_HEADER_CLASS,
        'shrink-0 cursor-grab touch-none px-2 py-1.5 whitespace-nowrap active:cursor-grabbing',
      )}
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
