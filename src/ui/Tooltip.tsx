import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import { cn } from "../lib/cn";
import { useOptionalStickyNotesChrome } from "../theme/StickyNotesChrome";

const SHOW_DELAY_MS = 200;

type TooltipProps = {
  label: string;
  children: ReactNode;
  className?: string;
};

type TooltipCoords = {
  top: number;
  left: number;
  placeBelow: boolean;
};

function coordsForTrigger(trigger: HTMLElement): TooltipCoords {
  const rect = trigger.getBoundingClientRect();
  const placeBelow = rect.top < 36;
  return {
    left: rect.left + rect.width / 2,
    top: placeBelow ? rect.bottom + 8 : rect.top - 8,
    placeBelow,
  };
}

export function Tooltip({ label, children, className }: TooltipProps) {
  const triggerRef = useRef<HTMLSpanElement>(null);
  const showTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const chrome = useOptionalStickyNotesChrome();
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<TooltipCoords | null>(null);

  const clearShowTimer = () => {
    if (showTimerRef.current) {
      clearTimeout(showTimerRef.current);
      showTimerRef.current = null;
    }
  };

  const hide = useCallback(() => {
    clearShowTimer();
    setOpen(false);
  }, []);

  const show = () => {
    clearShowTimer();
    showTimerRef.current = setTimeout(() => {
      const trigger = triggerRef.current;
      if (!trigger) return;
      setCoords(coordsForTrigger(trigger));
      setOpen(true);
    }, SHOW_DELAY_MS);
  };

  useEffect(() => {
    return () => {
      clearShowTimer();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onScroll = () => hide();
    window.addEventListener("scroll", onScroll, true);
    return () => window.removeEventListener("scroll", onScroll, true);
  }, [open, hide]);

  const portalTarget =
    chrome?.portalNode ??
    (typeof document !== "undefined" ? document.body : null);

  return (
    <span
      ref={triggerRef}
      className={cn("risn:inline-flex", className)}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocusCapture={show}
      onBlurCapture={hide}
    >
      {children}
      {open && coords && portalTarget
        ? createPortal(
            <span
              role="tooltip"
              data-testid="sticky-notes-tooltip"
              className={cn(
                "risn-tooltip risn:pointer-events-none risn:fixed risn:-translate-x-1/2 risn:rounded-md risn:border risn:border-slate-200/70 risn:bg-white/95 risn:px-2 risn:py-1 risn:text-xs risn:whitespace-nowrap risn:text-slate-700 risn:shadow-md risn:dark:border-slate-600/60 risn:dark:bg-slate-900/95 risn:dark:text-slate-200",
                coords.placeBelow ? "" : "risn:-translate-y-full",
              )}
              style={{ top: coords.top, left: coords.left }}
            >
              {label}
            </span>,
            portalTarget,
          )
        : null}
    </span>
  );
}
