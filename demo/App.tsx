import { useEffect, useState } from "react";

import {
  StickyNotesOverlay,
  StickyNotesProvider,
  StickyNotesThemeToggle,
  useStickyNotes,
  type StickyNotesColorScheme,
  type StickyNotesLauncherCorner,
  type StickyNotesLauncherPosition,
} from "../src/index";
import {
  SAMPLE_NOTE_MARKDOWN,
  WELCOME_NOTE_MARKDOWN,
  isDemoWelcomeNote,
} from "./sampleNoteMarkdown";

const LAUNCHER_COORDINATES = { top: 80, left: 24 } as const;
const LAUNCHER_COORDINATES_VALUE = "top: 80, left: 24";

const LAUNCHER_POSITIONS: StickyNotesLauncherPosition[] = [
  "bottom-right",
  "bottom-left",
  "top-right",
  "top-left",
  LAUNCHER_COORDINATES,
];

const DEMO_BTN_SECONDARY =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-800 shadow-sm transition hover:border-stone-400 hover:bg-stone-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-500 dark:hover:bg-slate-800";

const DEMO_BTN_PRIMARY =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-yellow-400 px-4 py-2.5 text-sm font-semibold text-stone-900 shadow-sm transition hover:bg-yellow-300";

const DEMO_PANEL =
  "rounded-2xl border border-stone-200/90 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900";

const DEMO_SELECT_CLASS =
  "cursor-pointer appearance-none rounded-lg border border-stone-300 bg-white py-1.5 pl-3 pr-9 text-sm text-stone-800 shadow-sm hover:border-stone-400 hover:bg-stone-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-500 dark:hover:bg-slate-800 [--demo-chevron:url('data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20fill=%27none%27%20viewBox=%270%200%2024%2024%27%20stroke=%27%23334155%27%20stroke-width=%272%27%3E%3Cpath%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%20d=%27m6%209%206%206%206-6%27/%3E%3C/svg%3E')] dark:[--demo-chevron:url('data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20fill=%27none%27%20viewBox=%270%200%2024%2024%27%20stroke=%27%23cbd5e1%27%20stroke-width=%272%27%3E%3Cpath%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%20d=%27m6%209%206%206%206-6%27/%3E%3C/svg%3E')]";

const DEMO_SELECT_STYLE = {
  backgroundImage: "var(--demo-chevron)",
  backgroundRepeat: "no-repeat",
  backgroundSize: "12px 12px",
  backgroundPosition: "right 0.75rem center",
} as const;

function launcherSelectValue(position: StickyNotesLauncherPosition): string {
  return typeof position === "string" ? position : LAUNCHER_COORDINATES_VALUE;
}

function parseLauncherSelect(value: string): StickyNotesLauncherPosition {
  if (value === LAUNCHER_COORDINATES_VALUE) {
    return { top: LAUNCHER_COORDINATES.top, left: LAUNCHER_COORDINATES.left };
  }
  return value as StickyNotesLauncherCorner;
}

function syncPageTheme(scheme: StickyNotesColorScheme) {
  document.documentElement.classList.toggle("dark", scheme === "dark");
  document.documentElement.style.colorScheme = scheme;
}

const DEMO_CREATE_NOTE_LABEL = "Markdown Gallery";
/** Keep in sync with the blocking script in `demo/index.html`. */
export const DEMO_DATABASE_NAME = "react-idb-sticky-notes-demo";
const DEMO_WELCOME_NOTE_SIZE = { width: 448, height: 640 } as const;
const DEMO_OVERLAY_Z_INDEX = 80;
const DEMO_NPM_PACKAGE = "react-idb-sticky-notes";
const DEMO_NPM_URL = `https://www.npmjs.com/package/${DEMO_NPM_PACKAGE}`;
const DEMO_GITHUB_URL = "https://github.com/AlexDjangoX/react-idb-sticky-notes";
const DEMO_INSTALL_COMMAND = `npm install ${DEMO_NPM_PACKAGE}`;
const DEMO_NPM_LOGO_SRC = `${import.meta.env.BASE_URL}npm-logo.svg`;
const DEMO_ICON_SRC = `${import.meta.env.BASE_URL}sticky-note-icon.jpg`;

type DemoMarkdownColors = {
  heading: string;
  text: string;
  accent: string;
};

type DemoMarkdownColorPreset = DemoMarkdownColors & { name: string };

/** Package defaults: purple headings, gray body, accent follows heading. */
const DEMO_MARKDOWN_COLOR_DEFAULTS: DemoMarkdownColors = {
  heading: "#7e22ce",
  text: "#111827",
  accent: "#7e22ce",
};

const DEMO_MARKDOWN_COLOR_PRESETS: readonly DemoMarkdownColorPreset[] = [
  { name: "Purple", ...DEMO_MARKDOWN_COLOR_DEFAULTS },
  {
    name: "Teal",
    heading: "#0f766e",
    text: "#1e293b",
    accent: "#0f766e",
  },
  {
    name: "Ocean",
    heading: "#1d4ed8",
    text: "#0f172a",
    accent: "#0284c7",
  },
  {
    name: "Forest",
    heading: "#166534",
    text: "#14532d",
    accent: "#15803d",
  },
  {
    name: "Sunset",
    heading: "#9a3412",
    text: "#1c1917",
    accent: "#c2410c",
  },
  {
    name: "Ink",
    heading: "#111827",
    text: "#374151",
    accent: "#4f46e5",
  },
];

const DEMO_MARKDOWN_COLOR_FIELDS: readonly {
  key: keyof DemoMarkdownColors;
  label: string;
}[] = [
  { key: "heading", label: "Heading" },
  { key: "text", label: "Text" },
  { key: "accent", label: "Accent" },
];

const DEMO_FEATURES: readonly { title: string; body: string }[] = [
  {
    title: "IndexedDB",
    body: "Notes stay in this browser. Refresh the page — nothing is sent to a server.",
  },
  {
    title: "Markdown",
    body: "Headings, tables, GFM, code, tasks, and footnotes. Preview when you leave the editor.",
  },
  {
    title: "Overlay chrome",
    body: "Dock and launcher belong to the package. They will not restyle the host page.",
  },
  {
    title: "Drag anywhere",
    body: "Resize, recolor, copy, hide, and two-step delete on desktop and touch.",
  },
];

function colorsMatch(a: DemoMarkdownColors, b: DemoMarkdownColors): boolean {
  return a.heading === b.heading && a.text === b.text && a.accent === b.accent;
}

function currentMarkdownColorPreset(
  colors: DemoMarkdownColors,
): DemoMarkdownColorPreset | null {
  return (
    DEMO_MARKDOWN_COLOR_PRESETS.find((preset) => colorsMatch(preset, colors)) ??
    null
  );
}

function nextMarkdownColorPreset(
  colors: DemoMarkdownColors,
): DemoMarkdownColorPreset {
  const index = DEMO_MARKDOWN_COLOR_PRESETS.findIndex((preset) =>
    colorsMatch(preset, colors),
  );
  const nextIndex =
    (index + 1 + DEMO_MARKDOWN_COLOR_PRESETS.length) %
    DEMO_MARKDOWN_COLOR_PRESETS.length;
  return DEMO_MARKDOWN_COLOR_PRESETS[nextIndex]!;
}

function DemoNpmLogo({ size = 20 }: { size?: number }) {
  return (
    <img
      src={DEMO_NPM_LOGO_SRC}
      alt=""
      width={size}
      height={size}
      className="shrink-0 rounded-sm"
      style={{ width: size, height: size }}
    />
  );
}

function GitHubMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
      <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0 1 12 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.167 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
    </svg>
  );
}

function DemoMarkdownColorCycleButton({
  colors,
  onCycle,
}: {
  colors: DemoMarkdownColors;
  onCycle: (preset: DemoMarkdownColorPreset) => void;
}) {
  const current = currentMarkdownColorPreset(colors);
  const next = nextMarkdownColorPreset(colors);
  const label = current
    ? `Cycle markdown colors. Current: ${current.name}. Next: ${next.name}.`
    : `Cycle markdown colors. Next: ${next.name}.`;

  return (
    <button
      type="button"
      data-testid="demo-md-colors-cycle"
      title={label}
      aria-label={label}
      onClick={() => onCycle(next)}
      className={DEMO_BTN_SECONDARY}
    >
      <span className="flex -space-x-1.5" aria-hidden>
        <span
          className="size-3.5 rounded-full border border-white dark:border-slate-900"
          style={{ backgroundColor: colors.heading }}
        />
        <span
          className="size-3.5 rounded-full border border-white dark:border-slate-900"
          style={{ backgroundColor: colors.text }}
        />
        <span
          className="size-3.5 rounded-full border border-white dark:border-slate-900"
          style={{ backgroundColor: colors.accent }}
        />
      </span>
      Cycle colors
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-3.5"
        aria-hidden
      >
        <path d="M21 12a9 9 0 1 1-6.22-8.56" />
        <path d="M21 3v6h-6" />
      </svg>
    </button>
  );
}

function parseCssHex(value: string): string | null {
  const trimmed = value.trim();
  const withHash = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
  if (/^#[0-9a-fA-F]{6}$/.test(withHash)) return withHash.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(withHash)) {
    const r = withHash[1];
    const g = withHash[2];
    const b = withHash[3];
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return null;
}

function DemoMarkdownColorField({
  colorKey,
  label,
  draft,
  applied,
  onDraftChange,
  onApply,
}: {
  colorKey: keyof DemoMarkdownColors;
  label: string;
  draft: string;
  applied: string;
  onDraftChange: (value: string) => void;
  onApply: (value: string) => void;
}) {
  const swatchId = `demo-md-color-${colorKey}`;
  const hexId = `${swatchId}-hex`;

  return (
    <div className="flex items-center gap-2 text-sm text-stone-700 dark:text-slate-300">
      <label htmlFor={hexId} className="cursor-pointer">
        {label}
      </label>
      <input
        id={swatchId}
        type="color"
        data-testid={swatchId}
        aria-label={`${label} swatch`}
        value={applied}
        onChange={(event) => {
          const next = event.target.value;
          onDraftChange(next);
          onApply(next);
        }}
        className="h-8 w-8 cursor-pointer rounded border border-stone-300 bg-white p-0.5 dark:border-slate-600 dark:bg-slate-900"
      />
      <input
        id={hexId}
        type="text"
        inputMode="text"
        autoComplete="off"
        spellCheck={false}
        data-testid={hexId}
        aria-label={`${label} hex`}
        value={draft}
        onChange={(event) => {
          const next = event.target.value;
          onDraftChange(next);
          const parsed = parseCssHex(next);
          if (parsed) onApply(parsed);
        }}
        className="w-[7.25rem] rounded-lg border border-stone-300 bg-white px-2 py-1.5 font-mono text-sm text-stone-800 shadow-sm hover:border-stone-400 focus:border-stone-500 focus:outline-none dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-500"
      />
    </div>
  );
}

function DemoInstallCard() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeoutId = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timeoutId);
  }, [copied]);

  return (
    <div className={`${DEMO_PANEL} flex h-full flex-col p-5`}>
      <p className="text-xs font-medium uppercase tracking-[0.14em] text-stone-500 dark:text-slate-400">
        Install from npm
      </p>
      <div className="mt-3 flex items-start gap-3 rounded-xl bg-stone-950 px-4 py-3 font-mono text-sm text-amber-50">
        <span className="select-none text-stone-500" aria-hidden>
          $
        </span>
        <code className="min-w-0 flex-1 whitespace-pre-wrap break-all">
          {DEMO_INSTALL_COMMAND}
        </code>
        <button
          type="button"
          className="shrink-0 cursor-pointer rounded-md px-2 py-1 text-xs font-medium text-amber-100 hover:bg-white/10"
          onClick={() => {
            void navigator.clipboard
              .writeText(DEMO_INSTALL_COMMAND)
              .then(() => setCopied(true))
              .catch(() => {});
          }}
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <p className="mt-3 text-sm text-stone-600 dark:text-slate-400">
        Peer: React 18 or later. CSS import{" "}
        <code className="rounded bg-stone-100 px-1 py-0.5 font-mono text-[0.8rem] dark:bg-slate-800">
          react-idb-sticky-notes/styles.css
        </code>
      </p>
      <a
        href={DEMO_NPM_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-auto inline-flex items-center gap-2 pt-4 text-sm font-medium text-stone-800 underline-offset-2 hover:underline dark:text-slate-200"
      >
        <DemoNpmLogo size={16} />
        View on npm
      </a>
    </div>
  );
}

function DemoHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-stone-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-6 py-3 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <img
            src={DEMO_ICON_SRC}
            alt=""
            width={40}
            height={40}
            className="size-10 rounded-xl shadow-sm ring-1 ring-black/10"
          />
          <div className="min-w-0">
            <p className="truncate font-semibold text-stone-900 dark:text-slate-100">
              Sticky notes
            </p>
            <p className="truncate font-mono text-xs text-stone-500 dark:text-slate-400">
              {DEMO_NPM_PACKAGE}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <a
            href={DEMO_NPM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-2.5 py-1 text-sm text-stone-700 shadow-sm hover:border-stone-300 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-500"
          >
            <DemoNpmLogo size={16} />
            <span className="hidden font-medium sm:inline">npm package</span>
          </a>
          <a
            href={DEMO_GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub repository"
            className="inline-flex size-9 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-700 shadow-sm hover:border-stone-300 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-500"
          >
            <GitHubMark />
          </a>
          <StickyNotesThemeToggle />
        </div>
      </div>
    </header>
  );
}

let demoWelcomeSeedChain: Promise<void> = Promise.resolve();

function welcomeNotePosition(): { top: number; left: number } {
  const width = window.innerWidth;
  const left = Math.max(
    24,
    Math.min(
      width - DEMO_WELCOME_NOTE_SIZE.width - 24,
      Math.round(width * 0.48),
    ),
  );
  return { top: 96, left };
}

function useDemoWelcomeSeed() {
  const { addNote, loadNotes, updateNote } = useStickyNotes();

  useEffect(() => {
    let cancelled = false;

    demoWelcomeSeedChain = demoWelcomeSeedChain.then(async () => {
      try {
        window.localStorage.removeItem(`${DEMO_DATABASE_NAME}:welcome-seeded`);
        const existing = await loadNotes();
        if (cancelled) return;
        if (existing.length === 0) {
          const id = await addNote({ content: WELCOME_NOTE_MARKDOWN });
          if (cancelled || !id) return;
          const notes = await loadNotes();
          const created = notes.find((note) => note.id === id);
          if (!created || cancelled) return;
          await updateNote({
            ...created,
            size: { ...DEMO_WELCOME_NOTE_SIZE },
            position: welcomeNotePosition(),
          });
          return;
        }
        const welcome = existing.find((note) =>
          isDemoWelcomeNote(note.content),
        );
        if (!welcome || welcome.content === WELCOME_NOTE_MARKDOWN) return;
        await updateNote({
          ...welcome,
          content: WELCOME_NOTE_MARKDOWN,
          size: { ...DEMO_WELCOME_NOTE_SIZE },
        });
      } catch {
        // IndexedDB may be unavailable; the demo still renders without a seed.
      }
    });

    return () => {
      cancelled = true;
    };
  }, [addNote, loadNotes, updateNote]);
}

function DemoPage({
  markdownColorDraft,
  markdownColors,
  onMarkdownColorDraftChange,
  onMarkdownColorsChange,
  onMarkdownColorsReset,
  onMarkdownColorsSet,
}: {
  markdownColorDraft: DemoMarkdownColors;
  markdownColors: DemoMarkdownColors;
  onMarkdownColorDraftChange: (
    key: keyof DemoMarkdownColors,
    value: string,
  ) => void;
  onMarkdownColorsChange: (
    key: keyof DemoMarkdownColors,
    value: string,
  ) => void;
  onMarkdownColorsReset: () => void;
  onMarkdownColorsSet: (colors: DemoMarkdownColors) => void;
}) {
  const { addNote } = useStickyNotes();
  useDemoWelcomeSeed();
  const [dockOpen, setDockOpen] = useState(false);
  const [launcherPosition, setLauncherPosition] =
    useState<StickyNotesLauncherPosition>("bottom-right");
  const [showLauncher, setShowLauncher] = useState(true);

  return (
    <div className="relative min-h-screen bg-stone-50 text-stone-900 dark:bg-slate-950 dark:text-slate-100">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(#d6d3d1_1px,transparent_1px)] bg-[size:22px_22px] opacity-70 dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)]"
        aria-hidden
      />
      <div className="relative flex min-h-screen flex-col">
        <DemoHeader />
        <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-10 lg:px-8 lg:py-14">
          <div className="grid items-stretch gap-10 xl:grid-cols-[minmax(0,1.2fr)_minmax(20rem,0.8fr)]">
            <div>
              <h1 className="text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl dark:text-slate-50">
                Sticky notes
              </h1>
              <p className="mt-4 inline-flex max-w-xl flex-wrap items-center gap-2.5 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-sm text-stone-600 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                <DemoNpmLogo size={18} />
                <span>
                  This is the live demo of the npm package{" "}
                  <a
                    href={DEMO_NPM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-stone-900 underline underline-offset-2 hover:text-stone-700 dark:text-slate-100 dark:hover:text-white"
                  >
                    {DEMO_NPM_PACKAGE}
                  </a>
                  .
                </span>
              </p>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-stone-600 dark:text-slate-300">
                Draggable, resizable notes for React. They persist in IndexedDB
                in this browser, and markdown preview turns on when you leave
                the editor.
              </p>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone-500 dark:text-slate-400">
                This page is the host app. Notes overlay it — they do not
                restyle the layout.{" "}
                <em>Remember, AI can write markdown for you.</em>{" "}
                <a
                  href="https://www.markdownguide.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-stone-800 underline underline-offset-2 hover:text-stone-950 dark:text-slate-200 dark:hover:text-white"
                >
                  Markdown syntax guide
                </a>
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  data-testid="demo-create-from-app"
                  className={DEMO_BTN_PRIMARY}
                  onClick={() => {
                    void addNote({ content: SAMPLE_NOTE_MARKDOWN });
                  }}
                >
                  {DEMO_CREATE_NOTE_LABEL}
                </button>
                <button
                  type="button"
                  data-testid="demo-open-dock"
                  className={DEMO_BTN_SECONDARY}
                  onClick={() => setDockOpen(true)}
                >
                  Open dock
                </button>
              </div>
            </div>
            <DemoInstallCard />
          </div>

          <ul className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {DEMO_FEATURES.map((feature) => (
              <li key={feature.title} className={`${DEMO_PANEL} p-4`}>
                <h2 className="font-medium text-stone-900 dark:text-slate-100">
                  {feature.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-600 dark:text-slate-400">
                  {feature.body}
                </p>
              </li>
            ))}
          </ul>

          <section
            className={`mt-8 ${DEMO_PANEL} px-5 py-4`}
            data-testid="demo-controls"
          >
            <h2 className="text-sm font-medium text-stone-800 dark:text-slate-200">
              Demo controls
            </h2>
            <div className="mt-4 flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
              <div>
                <h3 className="text-sm font-medium text-stone-800 dark:text-slate-200">
                  Overlay controls
                </h3>
                <p className="mt-1 text-sm text-stone-500 dark:text-slate-400">
                  The yellow launcher is the package button. Move it, or hide it
                  and open the dock from here.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-stone-700 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={showLauncher}
                      onChange={(event) =>
                        setShowLauncher(event.target.checked)
                      }
                    />
                    Built-in launcher
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-stone-700 dark:text-slate-300">
                    Corner
                    <select
                      className={DEMO_SELECT_CLASS}
                      style={DEMO_SELECT_STYLE}
                      value={launcherSelectValue(launcherPosition)}
                      onChange={(event) =>
                        setLauncherPosition(
                          parseLauncherSelect(event.target.value),
                        )
                      }
                    >
                      {LAUNCHER_POSITIONS.map((position) => {
                        const value = launcherSelectValue(position);
                        return (
                          <option key={value} value={value}>
                            {value}
                          </option>
                        );
                      })}
                    </select>
                  </label>
                </div>
              </div>
              <fieldset className="min-w-0 flex-1 xl:max-w-3xl">
                <legend className="text-sm font-medium text-stone-800 dark:text-slate-200">
                  Markdown colors
                </legend>
                <p className="mt-1 text-sm text-stone-500 dark:text-slate-400">
                  Click Cycle colors for the next theme, or type a hex. Headings
                  stay distinct from body copy.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <DemoMarkdownColorCycleButton
                    colors={markdownColors}
                    onCycle={onMarkdownColorsSet}
                  />
                  {DEMO_MARKDOWN_COLOR_FIELDS.map(({ key, label }) => (
                    <DemoMarkdownColorField
                      key={key}
                      colorKey={key}
                      label={label}
                      draft={markdownColorDraft[key]}
                      applied={markdownColors[key]}
                      onDraftChange={(value) =>
                        onMarkdownColorDraftChange(key, value)
                      }
                      onApply={(value) => onMarkdownColorsChange(key, value)}
                    />
                  ))}
                  <button
                    type="button"
                    data-testid="demo-md-colors-reset"
                    className={DEMO_BTN_SECONDARY}
                    onClick={onMarkdownColorsReset}
                  >
                    Reset
                  </button>
                </div>
              </fieldset>
            </div>
          </section>
        </main>
        <footer className="mx-auto w-full max-w-7xl px-6 pb-8 text-sm text-stone-500 lg:px-8 dark:text-slate-500">
          MIT · Overlay notes stay in this browser only.
        </footer>
      </div>
      <StickyNotesOverlay
        zIndex={DEMO_OVERLAY_Z_INDEX}
        dockOpen={dockOpen}
        onDockOpenChange={setDockOpen}
        launcherPosition={launcherPosition}
        launcher={showLauncher ? undefined : false}
      />
    </div>
  );
}

export function App() {
  const [markdownColorDraft, setMarkdownColorDraft] =
    useState<DemoMarkdownColors>({ ...DEMO_MARKDOWN_COLOR_DEFAULTS });
  const [markdownColors, setMarkdownColors] = useState<DemoMarkdownColors>({
    ...DEMO_MARKDOWN_COLOR_DEFAULTS,
  });

  useEffect(() => {
    return () => {
      document.documentElement.classList.remove("dark");
      document.documentElement.style.colorScheme = "";
    };
  }, []);

  return (
    <StickyNotesProvider
      databaseName={DEMO_DATABASE_NAME}
      markdownColors={markdownColors}
      onResolvedThemeChange={syncPageTheme}
    >
      <DemoPage
        markdownColorDraft={markdownColorDraft}
        markdownColors={markdownColors}
        onMarkdownColorDraftChange={(key, value) =>
          setMarkdownColorDraft((current) => ({ ...current, [key]: value }))
        }
        onMarkdownColorsChange={(key, value) =>
          setMarkdownColors((current) => ({ ...current, [key]: value }))
        }
        onMarkdownColorsReset={() => {
          setMarkdownColorDraft({ ...DEMO_MARKDOWN_COLOR_DEFAULTS });
          setMarkdownColors({ ...DEMO_MARKDOWN_COLOR_DEFAULTS });
        }}
        onMarkdownColorsSet={(colors) => {
          setMarkdownColorDraft({ ...colors });
          setMarkdownColors({ ...colors });
        }}
      />
    </StickyNotesProvider>
  );
}
