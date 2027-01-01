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
  label: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  side?: "auto" | "bottom";
  align?: "center" | "end";
};

type TooltipCoords = {
  top: number;
  centerX: number;
  right: number;
  placeBelow: boolean;
};

function coordsForTrigger(
  trigger: HTMLElement,
  side: "auto" | "bottom",
): TooltipCoords {
  const rect = trigger.getBoundingClientRect();
  const placeBelow = side === "bottom" || rect.top < 36;
  return {
    centerX: rect.left + rect.width / 2,
    right: rect.right,
    top: placeBelow ? rect.bottom + 8 : rect.top - 8,
    placeBelow,
  };
}

export function Tooltip({
  label,
  children,
  className,
  contentClassName,
  side = "auto",
  align = "center",
}: TooltipProps) {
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
      setCoords(coordsForTrigger(trigger, side));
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
            <div
              role="tooltip"
              data-testid="sticky-notes-tooltip"
              className={cn(
                "risn-tooltip risn:pointer-events-none risn:fixed risn:rounded-md risn:border risn:border-slate-200/70 risn:bg-white/95 risn:text-xs risn:text-slate-700 risn:shadow-md risn:dark:border-slate-600/60 risn:dark:bg-slate-900/95 risn:dark:text-slate-200",
                coords.placeBelow ? "" : "risn:-translate-y-full",
                align === "end"
                  ? "risn:-translate-x-full"
                  : "risn:-translate-x-1/2",
                contentClassName ??
                  "risn:px-2 risn:py-1 risn:whitespace-nowrap",
              )}
              style={{
                top: coords.top,
                left: align === "end" ? coords.right : coords.centerX,
              }}
            >
              {label}
            </div>,
            portalTarget,
          )
        : null}
    </span>
  );
}
