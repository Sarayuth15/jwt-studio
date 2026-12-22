/**
 * Tiny parser for inline markup in catalogue strings, e.g.
 * `Never accept <code>alg: none</code>.` Only the tags below are recognised;
 * everything else stays literal text. The result is rendered as React nodes, so
 * no HTML is ever injected.
 */
export const RICH_TAGS = ["code", "strong", "em", "link", "accent"] as const;
export type RichTag = (typeof RICH_TAGS)[number];
export type RichNode = string | { tag: RichTag; children: RichNode[] };

const TAG_RE = new RegExp(`<(/?)(${RICH_TAGS.join("|")})>`, "g");

export function parseRichText(text: string): RichNode[] {
  const root: RichNode[] = [];
  const stack: { tag: RichTag; children: RichNode[] }[] = [];
  const current = () => stack.at(-1)?.children ?? root;
  let last = 0;
  for (const match of text.matchAll(TAG_RE)) {
    if (match.index > last) current().push(text.slice(last, match.index));
    last = match.index + match[0].length;
    const tag = match[2] as RichTag;
    if (match[1]) {
      if (stack.pop()?.tag !== tag) throw new Error(`Unbalanced <${tag}> in a translation`);
    } else {
      const node = { tag, children: [] };
      current().push(node);
      stack.push(node);
    }
  }
  if (stack.length) throw new Error("Unclosed tag in a translation");
  if (last < text.length) root.push(text.slice(last));
  return root;
}
