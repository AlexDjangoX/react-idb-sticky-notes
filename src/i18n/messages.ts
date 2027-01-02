export type StickyNotesMessages = {
  showNotes: string;
  hideNotes: string;
  toggleNotes: string;
  addNote: string;
  addNoteError: string;
  typePlaceholder: string;
  dockTitle: string;
  dockAriaLabel: string;
  dockEmpty: string;
  closeDock: string;
  showAll: string;
  hideAll: string;
  showNote: string;
  hideNote: string;
  deleteNote: string;
  editNoteContent: string;
  previewNoteContent: string;
  copyNoteContent: string;
  copiedNoteContent: string;
  copyFailed: string;
  markdownHelpAria: string;
  markdownHelpIntro: string;
  markdownHelpMarkdownCol: string;
  markdownHelpResultCol: string;
  untitledNote: string;
  createdAt: string;
  resizeNote: string;
  /** Optional so full message sets written for earlier versions still compile. */
  dragNote?: string;
  selectColorYellow: string;
  selectColorGreen: string;
  selectColorBlue: string;
  selectColorPink: string;
  selectColorPurple: string;
  selectColorOrange: string;
  delete: string;
  confirmDelete: string;
  cancel: string;
  switchToLight: string;
  switchToDark: string;
};

export const DEFAULT_STICKY_NOTES_MESSAGES: StickyNotesMessages = {
  showNotes: "Show Notes",
  hideNotes: "Hide Notes",
  toggleNotes: "Open notes dock",
  addNote: "Add Note",
  addNoteError: "Could not create sticky note",
  typePlaceholder: "Type your note here...",
  dockTitle: "Sticky notes",
  dockAriaLabel: "Sticky notes list — drag to reposition",
  dockEmpty: "No notes yet. Add one to get started.",
  closeDock: "Close notes dock",
  showAll: "Show all",
  hideAll: "Hide all",
  showNote: "Show note on canvas",
  hideNote: "Hide note from canvas",
  deleteNote: "Delete note",
  editNoteContent: "Edit note",
  previewNoteContent: "Preview note",
  copyNoteContent: "Copy note to clipboard",
  copiedNoteContent: "Note copied to clipboard",
  copyFailed: "Could not copy note",
  markdownHelpAria: "Markdown you can use in this note",
  markdownHelpIntro: "Remember AI can write your markup",
  markdownHelpMarkdownCol: "Markdown",
  markdownHelpResultCol: "Result",
  untitledNote: "Untitled note",
  createdAt: "Created {date}",
  resizeNote: "Resize note",
  dragNote: "Move note with arrow keys",
  selectColorYellow: "Select yellow color",
  selectColorGreen: "Select green color",
  selectColorBlue: "Select blue color",
  selectColorPink: "Select pink color",
  selectColorPurple: "Select purple color",
  selectColorOrange: "Select orange color",
  delete: "Delete",
  confirmDelete: "Confirm delete",
  cancel: "Cancel",
  switchToLight: "Switch to light mode",
  switchToDark: "Switch to dark mode",
};

export const COLOR_LABEL_KEYS = [
  "selectColorYellow",
  "selectColorGreen",
  "selectColorBlue",
  "selectColorPink",
  "selectColorPurple",
  "selectColorOrange",
] as const satisfies ReadonlyArray<keyof StickyNotesMessages>;

export function mergeStickyNotesMessages(
  overrides?: Partial<StickyNotesMessages>,
): StickyNotesMessages {
  return { ...DEFAULT_STICKY_NOTES_MESSAGES, ...overrides };
}

export function formatCreatedAt(template: string, dateLabel: string): string {
  return template.replace("{date}", dateLabel);
}
