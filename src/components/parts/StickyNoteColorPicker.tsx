import { COLOR_LABEL_KEYS } from "../../i18n/messages";
import { useStickyNotesMessages } from "../../i18n/MessagesContext";
import { cn } from "../../lib/cn";
import { STICKY_NOTE_HEADER_ISLAND_CLASS } from "../../model/constants";
import {
  STICKY_NOTE_COLOR_TOKENS,
  stickyNoteColorClass,
  stickyNoteColorToken,
} from "../../model/noteColor";
import { Tooltip } from "../../ui/Tooltip";

const colors = [...STICKY_NOTE_COLOR_TOKENS];

type StickyNoteColorPickerProps = {
  selectedColor: string;
  onColorChange: (color: string) => void;
  onActivate?: () => void;
};

export function StickyNoteColorPicker({
  selectedColor,
  onColorChange,
  onActivate,
}: StickyNoteColorPickerProps) {
  const messages = useStickyNotesMessages();

  return (
    <div
      className={cn(STICKY_NOTE_HEADER_ISLAND_CLASS, "risn:gap-1.5")}
      data-testid="sticky-note-color-row"
      onPointerDown={(event) => {
        event.stopPropagation();
        onActivate?.();
      }}
    >
      {colors.map((color, index) => {
        const selected = stickyNoteColorToken(selectedColor) === color;
        return (
          <Tooltip key={color} label={messages[COLOR_LABEL_KEYS[index]!]}>
            <button
              type="button"
              data-testid={`sticky-note-color-${index}`}
              aria-label={messages[COLOR_LABEL_KEYS[index]!]}
              aria-pressed={selected}
              className={cn(
                "risn:size-3 risn:rounded-full risn:transition-transform risn:duration-200 risn:hover:scale-110 risn:motion-reduce:transition-none risn:motion-reduce:hover:scale-100",
                stickyNoteColorClass(color),
                selected &&
                  "risn:ring-2 risn:ring-gray-400 risn:dark:ring-gray-500",
              )}
              onClick={() => onColorChange(color)}
            />
          </Tooltip>
        );
      })}
    </div>
  );
}
