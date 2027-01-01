import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { cn } from "../lib/cn";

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
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<TooltipCoords | null>(null);

  const clearShowTimer = () => {
    if (showTimerRef.current) {
      clearTimeout(showTimerRef.current);
      showTimerRef.current = null;
    }
  };

  const hide = () => {
    clearShowTimer();
    setOpen(false);
  };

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
  }, [open]);

  return (
    <span
      ref={triggerRef}
      className={cn("inline-flex", className)}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocusCapture={show}
      onBlurCapture={hide}
    >
      {children}
      {open && coords && typeof document !== "undefined"
        ? createPortal(
            <span
              role="tooltip"
              data-testid="sticky-notes-tooltip"
              className={`pointer-events-none fixed z-[10060] -translate-x-1/2 rounded-md border border-slate-200/70 bg-white/95 px-2 py-1 text-xs whitespace-nowrap text-slate-700 shadow-md dark:border-slate-600/60 dark:bg-slate-900/95 dark:text-slate-200 ${
                coords.placeBelow ? "" : "-translate-y-full"
              }`}
              style={{ top: coords.top, left: coords.left }}
            >
              {label}
            </span>,
            document.body,
          )
        : null}
    </span>
  );
}
