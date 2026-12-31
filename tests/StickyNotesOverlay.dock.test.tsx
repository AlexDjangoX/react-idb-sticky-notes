import { fireEvent, render, screen } from '@testing-library/react';

import { StickyNotesOverlay } from '../src/overlay/StickyNotesOverlay';
import { StickyNotesProvider } from '../src/session/StickyNotesProvider';
import { deleteIndexedDb } from './setup';
import { resetStickyNotesDbCacheForTests } from '../src/store/indexedDb';

describe('StickyNotesOverlay dock', () => {
  beforeEach(async () => {
    await resetStickyNotesDbCacheForTests();
    await deleteIndexedDb('overlay-dock-test');
  });

  it('reopens the dock from the launcher after close', () => {
    render(
      <StickyNotesProvider
        databaseName="overlay-dock-test"
        defaultThemeMode="light"
        themeStorageKey={null}
      >
        <StickyNotesOverlay />
      </StickyNotesProvider>,
    );

    const dock = screen.getByTestId('sticky-notes-dock');
    expect(dock).not.toHaveAttribute('hidden');

    fireEvent.click(screen.getByTestId('sticky-notes-dock-close'));
    expect(dock).toHaveAttribute('hidden');

    fireEvent.click(screen.getByTestId('sticky-notes-dock-toggle'));
    expect(dock).not.toHaveAttribute('hidden');
  });
});
