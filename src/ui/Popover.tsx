import {
  cloneElement,
  useLayoutEffect,
  useRef,
  useState,
  type AriaAttributes,
  type ReactElement,
  type ReactNode,
} from "react";

import { cn } from "../lib/cn";
import { FloatingPortal } from "../theme/StickyNotesChrome";
import { placeFloatingPanel } from "./placeFloatingPanel";
import { FLOATING_SURFACE_CLASS } from "./Tooltip";

type PopoverProps = {
  content: ReactNode;
  children: ReactElement<AriaAttributes>;
  contentClassName?: string;
  contentTestId?: string;
};

export function Popover({
  content,
  children,
  contentClassName,
  contentTestId = "sticky-notes-popover",
}: PopoverProps) {
  const triggerRef = useRef<HTMLSpanElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<{
    top: number;
    left: number;
  } | null>(null);

  useLayoutEffect(() => {
    const trigger = triggerRef.current;
    const panel = contentRef.current;
    if (!open || !trigger || !panel) return;

    const close = () => {
      setOpen(false);
      setPosition(null);
    };
    const updatePosition = () =>
      setPosition(
        placeFloatingPanel(
          trigger.getBoundingClientRect(),
          { width: panel.offsetWidth, height: panel.offsetHeight },
          { width: window.innerWidth, height: window.innerHeight },
        ),
      );
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!trigger.contains(target) && !panel.contains(target)) close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };

    updatePosition();
    const controller = new AbortController();
    const { signal } = controller;
    window.addEventListener("resize", updatePosition, { signal });
    window.addEventListener("scroll", updatePosition, {
      signal,
      capture: true,
    });
    document.addEventListener("pointerdown", onPointerDown, { signal });
    document.addEventListener("keydown", onKeyDown, { signal });
    return () => controller.abort();
  }, [open]);

  return (
    <span
      ref={triggerRef}
      className="risn:inline-flex"
      onClick={() => setOpen((wasOpen) => !wasOpen)}
    >
      {cloneElement(children, {
        "aria-expanded": open,
        "aria-haspopup": "dialog",
      })}
      {open && (
        <FloatingPortal>
          <div
            ref={contentRef}
            role="dialog"
            aria-label={children.props["aria-label"]}
            data-testid={contentTestId}
            className={cn(FLOATING_SURFACE_CLASS, contentClassName)}
            style={{
              position: "fixed",
              top: position?.top ?? 0,
              left: position?.left ?? 0,
              visibility: position ? "visible" : "hidden",
            }}
          >
            {content}
          </div>
        </FloatingPortal>
      )}
    </span>
  );
}
