import { createContext, useContext, type ReactNode } from 'react';

import {
  mergeStickyNotesMessages,
  type StickyNotesMessages,
} from './messages';

const StickyNotesMessagesContext = createContext<StickyNotesMessages>(
  mergeStickyNotesMessages(),
);

export function StickyNotesMessagesProvider({
  messages,
  children,
}: {
  messages?: Partial<StickyNotesMessages>;
  children: ReactNode;
}) {
  return (
    <StickyNotesMessagesContext.Provider
      value={mergeStickyNotesMessages(messages)}
    >
      {children}
    </StickyNotesMessagesContext.Provider>
  );
}

export function useStickyNotesMessages(): StickyNotesMessages {
  return useContext(StickyNotesMessagesContext);
}
