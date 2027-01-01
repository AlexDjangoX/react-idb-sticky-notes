import { Moon, Sun } from "../ui/icons";

import { useStickyNotesMessages } from "../i18n/MessagesContext";
import { cn } from "../lib/cn";
import { IconButton } from "../ui/IconButton";
import { useStickyNotesTheme } from "./StickyNotesThemeProvider";

type StickyNotesThemeToggleProps = {
  className?: string;
};

export function StickyNotesThemeToggle({
  className,
}: StickyNotesThemeToggleProps) {
  const messages = useStickyNotesMessages();
  const { resolvedMode, setMode } = useStickyNotesTheme();
  const isDark = resolvedMode === "dark";
  const label = isDark ? messages.switchToLight : messages.switchToDark;

  return (
    <IconButton
      data-testid="sticky-notes-theme-toggle"
      aria-label={label}
      tooltip={label}
      aria-pressed={isDark}
      onClick={() => setMode(isDark ? "light" : "dark")}
      className={cn(
        "risn:size-9 risn:border risn:border-gray-200 risn:bg-white risn:p-0 risn:shadow-sm risn:dark:border-gray-700 risn:dark:bg-gray-900",
        className,
      )}
    >
      {isDark ? (
        <Sun className="risn:size-4" aria-hidden />
      ) : (
        <Moon className="risn:size-4" aria-hidden />
      )}
    </IconButton>
  );
}
