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
