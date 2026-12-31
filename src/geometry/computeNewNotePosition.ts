import { clampStickyNoteToViewport } from './clampStickyNotePosition';
import {
  STICKY_DEFAULT_SIZE,
  STICKY_DEFAULT_WIDTH,
  STICKY_HEADER_HEIGHT,
} from '../model/constants';
import type { StickyNoteData } from '../model/types';

export function computeNewNotePosition(
  noteIndex: number,
): StickyNoteData['position'] {
  const stagger = (noteIndex % 8) * 28;
  const draft = clampStickyNoteToViewport({
    id: 'placement-draft',
    content: '',
    color: '',
    visible: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    size: { width: STICKY_DEFAULT_WIDTH, height: STICKY_DEFAULT_SIZE },
    position: {
      top: Math.max(
        STICKY_HEADER_HEIGHT,
        window.innerHeight / 2 - STICKY_DEFAULT_SIZE / 2 + stagger,
      ),
      left: Math.max(
        0,
        window.innerWidth / 2 - STICKY_DEFAULT_WIDTH / 2 + stagger,
      ),
    },
  });

  return draft.position;
}
