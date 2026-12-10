import { cn } from "@/lib/utils";

const TOKEN_RE =
  /("(?:\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"(?:\s*:)?|\b(?:true|false)\b|\bnull\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g;

function classFor(token: string): string {
  if (token.startsWith('"')) return /:\s*$/.test(token) ? "text-json-key" : "text-json-string";
  if (token === "true" || token === "false") return "text-json-boolean";
  if (token === "null") return "text-json-null";
  return "text-json-number";
}

/**
 * Read-only JSON with syntax highlighting. Rendering goes through React text
 * nodes (no dangerouslySetInnerHTML), so token content can never inject markup.
 */
export function JsonView({
  value,
  className,
  label,
  testId,
}: {
  value: unknown;
  className?: string;
  label?: string;
  testId?: string;
}) {
  const text = typeof value === "string" ? value : JSON.stringify(value, null, 2);
  const nodes: React.ReactNode[] = [];
  let last = 0;
  let index = 0;
  for (const match of text.matchAll(TOKEN_RE)) {
    const start = match.index ?? 0;
    if (start > last) nodes.push(text.slice(last, start));
    nodes.push(
      <span key={index++} className={classFor(match[0])}>
        {match[0]}
      </span>,
    );
    last = start + match[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));

  return (
    <pre
      aria-label={label}
      data-testid={testId}
      tabIndex={0}
      className={cn(
        "bg-muted/40 token-break max-h-[28rem] overflow-auto rounded-md border p-3 font-mono text-[13px] leading-relaxed whitespace-pre-wrap",
        className,
      )}
    >
      <code>{nodes}</code>
    </pre>
  );
}
