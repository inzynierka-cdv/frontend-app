// The call page text comes from the data pipeline as plain text: paragraphs apart by a blank line,
// list items as lines starting with "• ", table rows with cells split by " | ".

export type PageBlock = { kind: "text"; lines: string[] } | { kind: "list"; items: string[] };

const BULLET = "• ";

/** Paragraphs and lists of the page text. Consecutive list items join one list, even across a blank line. */
export function pageBlocks(text: string): PageBlock[] {
  const blocks: PageBlock[] = [];
  for (const paragraph of text.split(/\n{2,}/)) {
    let current: PageBlock | null = null;
    for (const line of paragraph.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      const last = current ?? blocks.at(-1);
      if (trimmed.startsWith(BULLET)) {
        const item = trimmed.slice(BULLET.length);
        if (last?.kind === "list") last.items.push(item);
        else blocks.push((current = { kind: "list", items: [item] }));
        current = blocks.at(-1)!;
      } else if (current?.kind === "text") {
        current.lines.push(trimmed);
      } else {
        blocks.push((current = { kind: "text", lines: [trimmed] }));
      }
    }
  }
  return blocks;
}

/** The start of a long text, cut at a paragraph, line or word break before `limit` characters. */
export function pagePreview(text: string, limit: number): { text: string; truncated: boolean } {
  if (text.length <= limit) return { text, truncated: false };
  const head = text.slice(0, limit);
  const cut = [head.lastIndexOf("\n\n"), head.lastIndexOf("\n"), head.lastIndexOf(" ")].find(
    (index) => index > limit / 2,
  );
  return { text: head.slice(0, cut ?? limit).trimEnd(), truncated: true };
}

/** "https://www.funduszeunijne.gov.pl/nabory/x" → "funduszeunijne.gov.pl"; null when it is not a URL. */
export function pageHost(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}
