import { COLOR_LABEL_KEYS } from "../../i18n/messages";
import { useStickyNotesMessages } from "../../i18n/MessagesContext";
import { cn } from "../../lib/cn";
import {
  STICKY_NOTE_COLOR_CLASSES,
  STICKY_NOTE_HEADER_ISLAND_CLASS,
} from "../../model/constants";
import { Tooltip } from "../../ui/Tooltip";

const colors = [...STICKY_NOTE_COLOR_CLASSES];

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
      className={cn(STICKY_NOTE_HEADER_ISLAND_CLASS, "gap-1.5")}
      data-testid="sticky-note-color-row"
      onPointerDown={(event) => {
        event.stopPropagation();
        onActivate?.();
      }}
    >
      {colors.map((color, index) => {
        const selected = selectedColor === color;
        return (
          <Tooltip key={color} label={messages[COLOR_LABEL_KEYS[index]!]}>
            <button
              type="button"
              data-testid={`sticky-note-color-${index}`}
              aria-label={messages[COLOR_LABEL_KEYS[index]!]}
              aria-pressed={selected}
              className={cn(
                "size-3 rounded-full transition-transform duration-200 hover:scale-110 motion-reduce:transition-none motion-reduce:hover:scale-100",
                color,
                selected && "ring-2 ring-gray-400 dark:ring-gray-500",
              )}
              onClick={() => onColorChange(color)}
            />
          </Tooltip>
        );
      })}
    </div>
  );
}
