import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "../lib/cn";
import { FloatingPortal } from "../theme/StickyNotesChrome";

const SHOW_DELAY_MS = 200;

export const FLOATING_SURFACE_CLASS =
  "risn-tooltip risn:fixed risn:rounded-md risn:border risn:border-slate-200/70 risn:bg-white/95 risn:text-xs risn:text-slate-700 risn:shadow-md risn:dark:border-slate-600/60 risn:dark:bg-slate-900/95 risn:dark:text-slate-200";

type TooltipProps = {
  label: ReactNode;
  children: ReactNode;
  className?: string;
};

type TooltipPosition = { top: number; left: number; below: boolean };

function positionFor(trigger: HTMLElement): TooltipPosition {
  const rect = trigger.getBoundingClientRect();
  const below = rect.top < 36;
  return {
    left: rect.left + rect.width / 2,
    top: below ? rect.bottom + 8 : rect.top - 8,
    below,
  };
}

export function Tooltip({ label, children, className }: TooltipProps) {
  const showTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const [position, setPosition] = useState<TooltipPosition | null>(null);
  const open = position !== null;

  const hide = () => {
    clearTimeout(showTimerRef.current);
    setPosition(null);
  };

  const show = (trigger: HTMLElement) => {
    clearTimeout(showTimerRef.current);
    showTimerRef.current = setTimeout(
      () => setPosition(positionFor(trigger)),
      SHOW_DELAY_MS,
    );
  };

  useEffect(() => () => clearTimeout(showTimerRef.current), []);

  useEffect(() => {
    if (!open) return;
    const onScroll = () => {
      clearTimeout(showTimerRef.current);
      setPosition(null);
    };
    window.addEventListener("scroll", onScroll, true);
    return () => window.removeEventListener("scroll", onScroll, true);
  }, [open]);

  return (
    <span
      className={cn("risn:inline-flex", className)}
      onMouseEnter={(event) => show(event.currentTarget)}
      onMouseLeave={hide}
      onFocusCapture={(event) => show(event.currentTarget)}
      onBlurCapture={hide}
    >
      {children}
      {position && (
        <FloatingPortal>
          <div
            role="tooltip"
            data-testid="sticky-notes-tooltip"
            className={cn(
              FLOATING_SURFACE_CLASS,
              "risn:pointer-events-none risn:-translate-x-1/2 risn:px-2 risn:py-1 risn:whitespace-nowrap",
              !position.below && "risn:-translate-y-full",
            )}
            style={{ top: position.top, left: position.left }}
          >
            {label}
          </div>
        </FloatingPortal>
      )}
    </span>
  );
}
