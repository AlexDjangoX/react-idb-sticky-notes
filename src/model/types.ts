export interface StickyNoteData {
  id: string;
  content: string;
  color: string;
  position: { top: number; left: number };
  size: { width: number; height: number };
  /** When false the note stays mounted but is hidden on the canvas. */
  visible: boolean;
  createdAt: number;
  updatedAt: number;
}
