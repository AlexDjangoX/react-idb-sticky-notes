import type { StickyNoteData } from '../model/types';

export type StickyNoteProps = {
  note: StickyNoteData;
  onUpdate: (updatedNote: StickyNoteData) => Promise<boolean>;
  onDelete: (id: string) => void;
  onToggleVisibility: () => void;
  onActivate?: () => void;
  isFocused?: boolean;
  stackZIndex?: number;
};

export type UseStickyNoteOptions = Pick<
  StickyNoteProps,
  'note' | 'onUpdate' | 'onDelete' | 'onActivate'
>;
