export const FLOATING_PANEL_GAP_PX = 8;
export const FLOATING_PANEL_PADDING_PX = 8;

export type FloatingRect = {
  top: number;
  left: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
};

export type FloatingPanelSize = {
  width: number;
  height: number;
};

export type FloatingViewport = {
  width: number;
  height: number;
};

/**
 * Place a fixed panel next to a trigger, preferring below and overlapping the
 * trigger (end-aligned), then flipping/clamping so it stays in the viewport.
 */
export function placeFloatingPanel(
  trigger: FloatingRect,
  panel: FloatingPanelSize,
  viewport: FloatingViewport,
  options?: { gap?: number; padding?: number },
): { top: number; left: number } {
  const gap = options?.gap ?? FLOATING_PANEL_GAP_PX;
  const padding = options?.padding ?? FLOATING_PANEL_PADDING_PX;
  const maxLeft = Math.max(padding, viewport.width - padding - panel.width);
  const maxTop = Math.max(padding, viewport.height - padding - panel.height);

  const endAlignedLeft = trigger.right - panel.width;
  const startAlignedLeft = trigger.left;
  let left = endAlignedLeft;
  if (left < padding && startAlignedLeft <= maxLeft) {
    left = startAlignedLeft;
  }
  left = Math.min(Math.max(left, padding), maxLeft);

  const below = trigger.bottom + gap;
  const above = trigger.top - gap - panel.height;
  let top = below;
  if (below + panel.height > viewport.height - padding && above >= padding) {
    top = above;
  }
  top = Math.min(Math.max(top, padding), maxTop);

  return { top, left };
}
