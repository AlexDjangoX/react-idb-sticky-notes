import {
  applyStickyNotesColorScheme,
  getSystemColorScheme,
  resolveStickyNotesColorScheme,
  STICKY_NOTES_DARK_CLASS,
} from '../src/theme/colorScheme';

function mockMatchMedia(matches: boolean) {
  window.matchMedia = ((query: string) =>
    ({
      matches: query.includes('prefers-color-scheme: dark') ? matches : false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
      onchange: null,
    })) as typeof window.matchMedia;
}

describe('colorScheme', () => {
  afterEach(() => {
    document.documentElement.classList.remove(STICKY_NOTES_DARK_CLASS);
    document.documentElement.style.colorScheme = '';
  });

  it('toggles the dark class and color-scheme on the root', () => {
    applyStickyNotesColorScheme('dark');
    expect(document.documentElement).toHaveClass(STICKY_NOTES_DARK_CLASS);
    expect(document.documentElement.style.colorScheme).toBe('dark');

    applyStickyNotesColorScheme('light');
    expect(document.documentElement).not.toHaveClass(STICKY_NOTES_DARK_CLASS);
    expect(document.documentElement.style.colorScheme).toBe('light');
  });

  it('resolves system from matchMedia', () => {
    mockMatchMedia(true);
    expect(getSystemColorScheme()).toBe('dark');
    expect(resolveStickyNotesColorScheme('system')).toBe('dark');
    expect(resolveStickyNotesColorScheme('light')).toBe('light');

    mockMatchMedia(false);
    expect(resolveStickyNotesColorScheme('system')).toBe('light');
  });
});
