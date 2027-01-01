import {
  cloneElement,
  isValidElement,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import { cn } from "../lib/cn";
import { useOptionalStickyNotesChrome } from "../theme/StickyNotesChrome";
import { placeFloatingPanel } from "./placeFloatingPanel";

type PopoverProps = {
  content: ReactNode;
  children: ReactElement;
  className?: string;
  contentClassName?: string;
  contentTestId?: string;
};

type PopoverCoords = {
  top: number;
  left: number;
};

function readViewport(): { width: number; height: number } {
  return {
    width: window.innerWidth,
    height: window.innerHeight,
  };
}

export function Popover({
  content,
  children,
  className,
  contentClassName,
  contentTestId = "sticky-notes-popover",
}: PopoverProps) {
  const triggerRef = useRef<HTMLSpanElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const chrome = useOptionalStickyNotesChrome();
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<PopoverCoords | null>(null);

  const close = useCallback(() => {
    setOpen(false);
    setCoords(null);
  }, []);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    const panel = contentRef.current;
    if (!trigger || !panel) return;
    setCoords(
      placeFloatingPanel(
        trigger.getBoundingClientRect(),
        {
          width: panel.offsetWidth,
          height: panel.offsetHeight,
        },
        readViewport(),
      ),
    );
  }, []);

  const toggle = () => {
    setOpen((wasOpen) => !wasOpen);
  };

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, updatePosition]);

  useLayoutEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (triggerRef.current?.contains(target)) return;
      if (contentRef.current?.contains(target)) return;
      close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

  const portalTarget =
    chrome?.portalNode ??
    (typeof document !== "undefined" ? document.body : null);

  const trigger = isValidElement(children)
    ? cloneElement(children, {
        "aria-expanded": open,
        "aria-haspopup": "dialog",
      } as never)
    : children;

  return (
    <span
      ref={triggerRef}
      className={cn("risn:inline-flex", className)}
      onClick={toggle}
    >
      {trigger}
      {open && portalTarget
        ? createPortal(
            <div
              ref={contentRef}
              role="dialog"
              data-testid={contentTestId}
              className={cn(
                "risn-tooltip risn:fixed risn:rounded-md risn:border risn:border-slate-200/70 risn:bg-white/95 risn:text-xs risn:text-slate-700 risn:shadow-md risn:dark:border-slate-600/60 risn:dark:bg-slate-900/95 risn:dark:text-slate-200",
                contentClassName,
              )}
              style={{
                position: "fixed",
                top: coords?.top ?? 0,
                left: coords?.left ?? 0,
                visibility: coords ? "visible" : "hidden",
              }}
            >
              {content}
            </div>,
            portalTarget,
          )
        : null}
    </span>
  );
}
