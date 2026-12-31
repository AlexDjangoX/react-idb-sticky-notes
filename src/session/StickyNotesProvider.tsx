import type { ReactNode } from 'react';

import { StickyNotesMessagesProvider } from '../i18n/MessagesContext';
import type { StickyNotesMessages } from '../i18n/messages';
import { StickyNotesContext } from './stickyNotesContext';
import { useStickyNotesController } from './useStickyNotesController';

export type StickyNotesProviderProps = {
  /** IndexedDB database name. Required so hosts on the same origin do not collide. */
  databaseName: string;
  /** Partition inside the store (user id, guest, workspace). Defaults to `default`. */
  scopeId?: string;
  messages?: Partial<StickyNotesMessages>;
  children: ReactNode;
};

function StickyNotesSession({
  databaseName,
  scopeId,
  children,
}: {
  databaseName: string;
  scopeId: string;
  children: ReactNode;
}) {
  const api = useStickyNotesController(databaseName, scopeId);
  return (
    <StickyNotesContext.Provider value={api}>
      {children}
    </StickyNotesContext.Provider>
  );
}

export function StickyNotesProvider({
  databaseName,
  scopeId = 'default',
  messages,
  children,
}: StickyNotesProviderProps) {
  return (
    <StickyNotesMessagesProvider messages={messages}>
      <StickyNotesSession
        key={`${databaseName}:${scopeId}`}
        databaseName={databaseName}
        scopeId={scopeId}
      >
        {children}
      </StickyNotesSession>
    </StickyNotesMessagesProvider>
  );
}
