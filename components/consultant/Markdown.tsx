import { Fragment, type ReactNode } from "react";

/** Inline **bold** and _italic_. */
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|_[^_]+_)/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i} className="font-semibold text-white">{part.slice(2, -2)}</strong>;
    if (part.length > 2 && part.startsWith("_") && part.endsWith("_")) return <em key={i} className="text-slate-400">{part.slice(1, -1)}</em>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

type Block = { kind: "p" | "ul" | "ol"; lines: string[] };

const BULLET = /^\s*[-*•] /;
const NUMBERED = /^\s*\d+[.)] /;

/** Group lines into paragraphs and lists; a list can start right after a text line. */
function toBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  for (const raw of text.trim().split("\n")) {
    const kind: Block["kind"] | null = !raw.trim() ? null : BULLET.test(raw) ? "ul" : NUMBERED.test(raw) ? "ol" : "p";
    if (!kind) {
      blocks.push({ kind: "p", lines: [] }); // blank line ends the current block
      continue;
    }
    const line = raw.replace(kind === "ul" ? BULLET : kind === "ol" ? NUMBERED : /^/, "");
    const last = blocks[blocks.length - 1];
    if (last && last.kind === kind && last.lines.length) last.lines.push(line);
    else blocks.push({ kind, lines: [line] });
  }
  return blocks.filter((b) => b.lines.length);
}

/** Minimal Markdown renderer for consultant answers: paragraphs, bullet and numbered lists, bold, italic. */
export default function Markdown({ text }: { text: string }) {
  return (
    <div className="space-y-3">
      {toBlocks(text).map((b, bi) =>
        b.kind === "ul" ? (
          <ul key={bi} className="list-disc space-y-1 pl-5">
            {b.lines.map((l, li) => (
              <li key={li}>{inline(l)}</li>
            ))}
          </ul>
        ) : b.kind === "ol" ? (
          <ol key={bi} className="list-decimal space-y-1 pl-5">
            {b.lines.map((l, li) => (
              <li key={li}>{inline(l)}</li>
            ))}
          </ol>
        ) : (
          <p key={bi}>
            {b.lines.map((l, li) => (
              <Fragment key={li}>
                {li > 0 && <br />}
                {inline(l)}
              </Fragment>
            ))}
          </p>
        )
      )}
    </div>
  );
}
