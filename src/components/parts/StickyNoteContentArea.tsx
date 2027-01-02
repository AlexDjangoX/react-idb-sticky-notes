import type React from "react";

import { StickyNoteMarkdown } from "../../content/StickyNoteMarkdown";
import { useStickyNotesMessages } from "../../i18n/MessagesContext";
import { STICKY_NOTE_CONTENT_MAX } from "../../model/constants";

type StickyNoteContentAreaProps = {
  content: string;
  showPreview: boolean;
  autoFocus: boolean;
  onFocus: () => void;
  onBlur: () => void;
  onPaste: (e: React.ClipboardEvent<HTMLTextAreaElement>) => void;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onPreviewContentChange?: (content: string) => void;
};

export function StickyNoteContentArea({
  content,
  showPreview,
  autoFocus,
  onFocus,
  onBlur,
  onPaste,
  onChange,
  onPreviewContentChange,
}: StickyNoteContentAreaProps) {
  const messages = useStickyNotesMessages();

  if (showPreview) {
    return (
      <div
        data-testid="sticky-note-content-preview"
        className="risn:min-h-0 risn:flex-1 risn:touch-manipulation risn:overflow-y-auto risn:p-3 risn:text-sm risn:leading-relaxed risn:text-gray-800 risn:sm:text-base risn:dark:text-gray-900"
      >
        <StickyNoteMarkdown
          content={content}
          onContentChange={onPreviewContentChange}
        />
      </div>
    );
  }

  return (
    <textarea
      autoFocus={autoFocus}
      data-testid="sticky-note-content"
      maxLength={STICKY_NOTE_CONTENT_MAX}
      value={content}
      onFocus={onFocus}
      onBlur={onBlur}
      onPaste={onPaste}
      onChange={onChange}
      aria-label={messages.typePlaceholder}
      className="risn:min-h-0 risn:w-full risn:flex-1 risn:resize-none risn:overflow-y-auto risn:border-none risn:bg-transparent risn:p-3 risn:text-sm risn:leading-relaxed risn:text-gray-800 risn:placeholder:text-gray-500 risn:focus:ring-0 risn:sm:text-base risn:dark:text-gray-900 risn:dark:placeholder:text-gray-600"
      placeholder={messages.typePlaceholder}
      style={{
        overflowWrap: "break-word",
        wordWrap: "break-word",
      }}
    />
  );
}
