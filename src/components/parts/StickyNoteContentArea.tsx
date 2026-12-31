import type React from 'react';
import { useMemo } from 'react';
import Markdown from 'react-markdown';

import { useStickyNotesMessages } from '../../i18n/MessagesContext';
import { STICKY_NOTE_CONTENT_MAX } from '../../model/constants';

type StickyNoteContentAreaProps = {
  content: string;
  showPreview: boolean;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  onFocus: () => void;
  onBlur: () => void;
  onPaste: (e: React.ClipboardEvent<HTMLTextAreaElement>) => void;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
};

export function StickyNoteContentArea({
  content,
  showPreview,
  textareaRef,
  onFocus,
  onBlur,
  onPaste,
  onChange,
}: StickyNoteContentAreaProps) {
  const messages = useStickyNotesMessages();

  const contentPreview = useMemo(
    () => (
      <div className="prose prose-sm max-w-none text-gray-800 dark:text-gray-900">
        <Markdown>{content}</Markdown>
      </div>
    ),
    [content],
  );

  if (showPreview) {
    return (
      <div
        data-testid="sticky-note-content-preview"
        className="min-h-0 flex-1 overflow-y-auto p-3 text-sm leading-relaxed text-gray-800 sm:text-base dark:text-gray-900"
      >
        {contentPreview}
      </div>
    );
  }

  return (
    <textarea
      ref={textareaRef}
      data-testid="sticky-note-content"
      maxLength={STICKY_NOTE_CONTENT_MAX}
      value={content}
      onFocus={onFocus}
      onBlur={onBlur}
      onPaste={onPaste}
      onChange={onChange}
      aria-label={messages.typePlaceholder}
      className="min-h-0 w-full flex-1 resize-none overflow-y-auto border-none bg-transparent p-3 text-sm leading-relaxed text-gray-800 placeholder:text-gray-500 focus:ring-0 sm:text-base dark:text-gray-900 dark:placeholder:text-gray-600"
      placeholder={messages.typePlaceholder}
      style={{
        overflowWrap: 'break-word',
        wordWrap: 'break-word',
      }}
    />
  );
}
