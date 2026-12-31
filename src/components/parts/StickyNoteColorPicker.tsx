import { COLOR_LABEL_KEYS } from '../../i18n/messages';
import { useStickyNotesMessages } from '../../i18n/MessagesContext';
import { STICKY_NOTE_COLOR_CLASSES } from '../../model/constants';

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
    <div className="flex space-x-1" data-testid="sticky-note-color-row">
      {colors.map((color, index) => (
        <button
          key={color}
          type="button"
          data-testid={`sticky-note-color-${index}`}
          aria-label={messages[COLOR_LABEL_KEYS[index]!]}
          aria-pressed={selectedColor === color}
          className={`size-3 rounded-full sm:size-4 ${color} ${
            selectedColor === color
              ? 'ring-2 ring-gray-400 dark:ring-gray-600'
              : ''
          }`}
          onClick={() => onColorChange(color)}
        />
      ))}
    </div>
  );
}
