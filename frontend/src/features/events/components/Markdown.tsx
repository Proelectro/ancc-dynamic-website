import type { ReactNode } from "react";

/*
 * The Markdown our write-ups need: headings, lists, quotes, code, **bold**, *italic* and [links](https://...).
 * It builds React elements, never HTML strings, so nothing in the text can inject markup.
 */

const INLINE = /`([^`]+)`|\*\*(.+?)\*\*|\*([^*\s][^*]*)\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/;

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let rest = text;
  for (let key = 0; rest; key++) {
    const m = INLINE.exec(rest);
    if (!m) break;
    if (m.index) out.push(rest.slice(0, m.index));
    const [all, code, bold, italic, label, url] = m;
    if (code) {
      out.push(
        <code key={key} className="rounded bg-surface-2 px-1 py-0.5 font-mono text-[0.9em]">
          {code}
        </code>,
      );
    } else if (bold) out.push(<strong key={key}>{inline(bold)}</strong>);
    else if (italic) out.push(<em key={key}>{inline(italic)}</em>);
    else if (label) {
      out.push(
        <a key={key} href={url} target="_blank" rel="noreferrer" className="text-accent underline underline-offset-2">
          {inline(label)}
        </a>,
      );
    }
    rest = rest.slice(m.index + all.length);
  }
  if (rest) out.push(rest);
  return out;
}

const BULLET = /^\s*[-*]\s+/;
const NUMBER = /^\s*\d+[.)]\s+/;
const QUOTE = /^>\s?/;
const HEADING = /^(#{1,6})\s+(.*)$/;
const FENCE = /^```/;
const startsBlock = (line: string) => [BULLET, NUMBER, QUOTE, HEADING, FENCE].some((r) => r.test(line));

function blocks(source: string): ReactNode[] {
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const out: ReactNode[] = [];
  let i = 0;

  /** Takes lines while `test` matches, without the matched prefix. */
  const take = (test: RegExp) => {
    const taken: string[] = [];
    while (i < lines.length && test.test(lines[i]!)) taken.push(lines[i++]!.replace(test, ""));
    return taken;
  };

  while (i < lines.length) {
    const line = lines[i]!;
    const key = i;
    const heading = HEADING.exec(line);
    if (!line.trim()) {
      i++;
    } else if (FENCE.test(line)) {
      const code: string[] = [];
      for (i++; i < lines.length && !FENCE.test(lines[i]!); i++) code.push(lines[i]!);
      i++; // the closing fence
      out.push(
        <pre key={key} className="overflow-x-auto rounded-lg bg-surface-2 p-3 font-mono text-sm">
          {code.join("\n")}
        </pre>,
      );
    } else if (heading) {
      // The page already has an h1 and section h2s.
      const Tag = heading[1]!.length <= 2 ? "h3" : "h4";
      out.push(
        <Tag key={key} className="pt-2 font-semibold">
          {inline(heading[2]!)}
        </Tag>,
      );
      i++;
    } else if (BULLET.test(line) || NUMBER.test(line)) {
      const ordered = !BULLET.test(line);
      const List = ordered ? "ol" : "ul";
      out.push(
        <List key={key} className={ordered ? "list-decimal space-y-1 pl-5" : "list-disc space-y-1 pl-5"}>
          {take(ordered ? NUMBER : BULLET).map((item, n) => (
            <li key={n}>{inline(item)}</li>
          ))}
        </List>,
      );
    } else if (QUOTE.test(line)) {
      out.push(
        <blockquote key={key} className="border-l-2 border-accent pl-3 text-muted">
          {inline(take(QUOTE).join(" "))}
        </blockquote>,
      );
    } else {
      const text = [lines[i++]!];
      while (i < lines.length && lines[i]!.trim() && !startsBlock(lines[i]!)) text.push(lines[i++]!);
      out.push(<p key={key}>{inline(text.join(" "))}</p>);
    }
  }
  return out;
}

export function Markdown({ children }: { children: string }) {
  return <div className="space-y-3 leading-relaxed [overflow-wrap:anywhere]">{blocks(children)}</div>;
}
