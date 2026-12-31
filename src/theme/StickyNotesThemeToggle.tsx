import { Moon, Sun } from 'lucide-react';

import { useStickyNotesMessages } from '../i18n/MessagesContext';
import { cn } from '../lib/cn';
import { IconButton } from '../ui/IconButton';
import { useStickyNotesTheme } from './StickyNotesThemeProvider';

type StickyNotesThemeToggleProps = {
  className?: string;
};

export function StickyNotesThemeToggle({
  className,
}: StickyNotesThemeToggleProps) {
  const messages = useStickyNotesMessages();
  const { resolvedMode, setMode } = useStickyNotesTheme();
  const isDark = resolvedMode === 'dark';
  const label = isDark ? messages.switchToLight : messages.switchToDark;

  return (
    <IconButton
      data-testid="sticky-notes-theme-toggle"
      aria-label={label}
      tooltip={label}
      aria-pressed={isDark}
      onClick={() => setMode(isDark ? 'light' : 'dark')}
      className={cn(
        'size-9 border border-gray-200 bg-white p-0 shadow-sm dark:border-gray-700 dark:bg-gray-900',
        className,
      )}
    >
      {isDark ? (
        <Sun className="size-4" aria-hidden />
      ) : (
        <Moon className="size-4" aria-hidden />
      )}
    </IconButton>
  );
}
