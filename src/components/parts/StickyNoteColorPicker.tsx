import { COLOR_LABEL_KEYS } from '../../i18n/messages';
import { useStickyNotesMessages } from '../../i18n/MessagesContext';
import { cn } from '../../lib/cn';
import { STICKY_NOTE_COLOR_CLASSES } from '../../model/constants';
import { Tooltip } from '../../ui/Tooltip';

const colors = [...STICKY_NOTE_COLOR_CLASSES];

type StickyNoteColorPickerProps = {
  selectedColor: string;
  onColorChange: (color: string) => void;
};

export function StickyNoteColorPicker({
  selectedColor,
  onColorChange,
}: StickyNoteColorPickerProps) {
  const messages = useStickyNotesMessages();

  return (
    <div
      className="flex shrink-0 items-center gap-1 rounded-md bg-gray-100 px-1.5 py-1 dark:bg-gray-800"
      data-testid="sticky-note-color-row"
      onPointerDown={(event) => event.stopPropagation()}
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
                'size-3 rounded-full',
                color,
                selected
                  ? 'ring-2 ring-gray-700 ring-offset-1 ring-offset-gray-100 dark:ring-gray-200 dark:ring-offset-gray-800'
                  : 'ring-1 ring-black/10 opacity-80 hover:opacity-100 dark:ring-white/20',
              )}
              onClick={() => onColorChange(color)}
            />
          </Tooltip>
        );
      })}
    </div>
  );
}
