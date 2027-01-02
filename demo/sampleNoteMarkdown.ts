export const WELCOME_NOTE_TITLE = "Top menu";

export function isDemoWelcomeNote(content: string): boolean {
  const start = content.trimStart();
  return (
    start.startsWith("# Try this note") ||
    start.startsWith("You are on the live demo") ||
    start.startsWith(`# ${WELCOME_NOTE_TITLE}`)
  );
}

/** First-visit demo note: tells a visitor what this page is and what to try. */
export const WELCOME_NOTE_MARKDOWN = `You are on the live demo of [react-idb-sticky-notes](https://www.npmjs.com/package/react-idb-sticky-notes). This is a real overlay note, not a picture of one.

# ${WELCOME_NOTE_TITLE}

| Icon | What it does |
| --- | --- |
| ![Color dots](note-toolbar-colors.svg) | Recolor this paper |
| ![Markdown help](note-toolbar-help.svg) | Markdown cheatsheet |
| ![Copy](note-toolbar-copy.svg) | Copy this note |
| ![Edit](note-toolbar-edit.svg) | Edit or preview markdown |
| ![Hide](note-toolbar-hide.svg) | Hide from the page (stays in the dock) |
| ![Delete](note-toolbar-delete.svg) | Delete — then confirm |

> Drag the **header**. Resize the **corner**. Click the paper to edit. Click away (or the notepad icon) to preview markdown.

## Do this on the demo

- [ ] Drag me so I do not cover the page copy
- [ ] Recolor me with the dots in the toolbar
- [ ] Open the dock from the **yellow launcher**
- [ ] Click **Markdown Gallery** for a full syntax tour
- [ ] Use **Demo controls** (below the cards) and cycle colors

| Want | Where |
| --- | --- |
| Light / dark | Moon / sun in the header |
| Install command | The npm card on this page |
| Cheatsheet | Help control on this toolbar |

\`\`\`bash
npm install react-idb-sticky-notes
\`\`\`

Refresh — I come back from *IndexedDB* in this browser. Nothing is sent to a server.

*Remember, AI can write markdown for you.* Need the shorthand? [Markdown syntax guide](https://www.markdownguide.org/).
`;

export const SAMPLE_NOTE_MARKDOWN = `# Markdown gallery

A compact tour of common syntax.[^1] Package listing: [react-idb-sticky-notes on npm](https://www.npmjs.com/package/react-idb-sticky-notes).

| Element | Example | Notes |
| --- | --- | --- |
| Emphasis | **bold**, *italic* | Can nest |
| Strike | ~~removed~~ | GFM |
| Code | \`map()\` | Fenced block below |
| Link | [npm](https://www.npmjs.com/package/react-idb-sticky-notes) | Opens in a new tab |

## Headings

### Level 3
#### Level 4

Mix **bold**, *italic*, ***both***, and ~~strikethrough~~ in one sentence, plus \`inline code\` such as \`Array.prototype.map\`.

\`\`\`js
function greet(name) {
  return \`hello, \${name}\`;
}
\`\`\`

> Blockquotes can carry a short aside.
>
> They may span more than one paragraph.

---

## Lists

1. First ordered item
2. Second ordered item
   1. Nested ordered item
3. Third ordered item

- Unordered item
- Another item
  - Nested unordered item

Task list:

- [x] Write the outline
- [x] Add a table near the top
- [ ] Review on a narrow note

See the [npm package page](https://www.npmjs.com/package/react-idb-sticky-notes) and the [Markdown guide](https://www.markdownguide.org/).

![Markdown logo](markdown-logo.svg)

[^1]: Footnotes are part of GitHub Flavored Markdown. Support depends on the renderer.
`;
