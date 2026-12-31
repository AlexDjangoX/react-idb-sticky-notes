import { motion } from 'framer-motion';

import { useStickyNote } from '../hooks/useStickyNote';
import { cn } from '../lib/cn';
import {
  STICKY_MIN_WIDTH,
  STICKY_NOTE_SURFACE_CLASS,
} from '../model/constants';
import { StickyNoteContentArea } from './parts/StickyNoteContentArea';
import { StickyNoteHeader } from './parts/StickyNoteHeader';
import { StickyNoteResizeHandle } from './parts/StickyNoteResizeHandle';
import type { StickyNoteProps } from './types';

export function StickyNote({
  note,
  onUpdate,
  onDelete,
  onToggleVisibility,
  onActivate,
  isFocused = false,
  stackZIndex,
}: StickyNoteProps) {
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
    handleColorChange,
    handleDelete,
    toggleContentEdit,
    handleResizePointerDown,
  } = useStickyNote({
    note,
    onUpdate,
    onDelete,
    onActivate,
  });

  return (
    <motion.div
      ref={setNoteRef}
      data-testid="sticky-note"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{
        opacity: 0,
        scale: 0.8,
        transition: { duration: 0.2, ease: 'easeOut' },
      }}
      transition={{ duration: 0.3, ease: [0.25, 1, 0.5, 1.3] }}
      layout={false}
      className={cn(
        'sticky-note absolute flex flex-col',
        STICKY_NOTE_SURFACE_CLASS,
        localNote.color,
        isFocused && 'ring-2 ring-amber-400/70 dark:ring-amber-500/50',
      )}
      onPointerDown={() => onActivate?.()}
      style={{
        top: `${localNote.position.top}px`,
        left: `${localNote.position.left}px`,
        width: `${renderedSize.width}px`,
        minWidth: `${STICKY_MIN_WIDTH}px`,
        height: `${renderedSize.height}px`,
        cursor: 'default',
        pointerEvents: 'auto',
        touchAction: 'none',
        opacity: isDragging ? 0.85 : 1,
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
      />
      <div
        data-testid="sticky-note-paper"
        className={cn('relative flex min-h-0 flex-1 flex-col', localNote.color)}
      >
        <StickyNoteContentArea
          content={localNote.content}
          showPreview={showContentPreview}
          textareaRef={textareaRef}
          onFocus={handleContentFocus}
          onBlur={handleContentBlur}
          onPaste={handleContentPaste}
          onChange={handleContentChange}
        />
        <StickyNoteResizeHandle onPointerDown={handleResizePointerDown} />
      </div>
    </motion.div>
  );
}
