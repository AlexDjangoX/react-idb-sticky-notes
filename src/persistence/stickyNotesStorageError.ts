export function isBenignStickyNotesAbortError(error: unknown): boolean {
  if (typeof error !== "object" || error === null || !("name" in error)) {
    return false;
  }
  const name = String((error as { name: unknown }).name);
  return name === "AbortError" || name === "DOMException";
}

export function isQuotaError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as { name?: string }).name === "QuotaExceededError"
  );
}
