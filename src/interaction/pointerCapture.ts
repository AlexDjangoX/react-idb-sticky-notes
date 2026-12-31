export function tryPointerCapture(
  element: HTMLElement,
  pointerId: number,
): void {
  try {
    element.setPointerCapture(pointerId);
  } catch {
    // Gracefully degrade when capture is unsupported.
  }
}

export function tryReleasePointerCapture(
  element: HTMLElement,
  pointerId: number,
): void {
  try {
    element.releasePointerCapture(pointerId);
  } catch {
    // Ignore when capture was already released.
  }
}
