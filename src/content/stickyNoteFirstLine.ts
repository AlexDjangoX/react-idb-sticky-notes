export function stickyNoteFirstLine(content: string): string {
  return (
    content
      .split('\n')
      .map((part) => part.trim())
      .find(Boolean) ?? ''
  );
}

function stripMarkdownLinks(line: string): string {
  return line.replace(/\[([^\]]+)\]\(((?:[^()]|\([^()]*\))*)\)/g, '$1');
}

export function stickyNoteDockPreview(content: string): string {
  const line = stickyNoteFirstLine(content);
  if (!line) return '';

  return stripMarkdownLinks(line)
    .replace(/^#{1,6}\s+/, '')
    .replace(/(?<![\w*])\*\*([^*]+)\*\*(?![\w*])/g, '$1')
    .replace(/(?<![\w*])__([^_]+)__(?![\w*(])/g, '$1')
    .replace(/(?<![\w*])\*([^*]+)\*(?![\w*])/g, '$1')
    .replace(/(?<![\w*])_([^_]+)_(?![\w*])/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^\s*[-*+]\s+/, '')
    .replace(/^\s*\d+\.\s+/, '')
    .trim();
}
