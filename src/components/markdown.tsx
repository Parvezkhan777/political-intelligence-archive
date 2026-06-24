import * as React from "react";

/**
 * Minimal, dependency-free Markdown renderer for trusted (admin/AI-drafted)
 * content. Supports headings, paragraphs, unordered lists, blockquotes,
 * **bold**, *italic*, `code`, and [links](url). Renders React elements
 * (no dangerouslySetInnerHTML).
 */
function inline(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const regex = /(\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`|\[([^\]]+)\]\(([^)]+)\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = regex.exec(text))) {
    if (m.index > last) nodes.push(text.slice(last, m.index));
    if (m[2]) nodes.push(<strong key={`${keyPrefix}-${i}`}>{m[2]}</strong>);
    else if (m[3]) nodes.push(<em key={`${keyPrefix}-${i}`}>{m[3]}</em>);
    else if (m[4]) nodes.push(<code key={`${keyPrefix}-${i}`} className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em]">{m[4]}</code>);
    else if (m[5] && m[6])
      nodes.push(
        <a key={`${keyPrefix}-${i}`} href={m[6]} className="text-accent underline underline-offset-2" target="_blank" rel="noopener noreferrer">
          {m[5]}
        </a>
      );
    last = m.index + m[0].length;
    i++;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

export function Markdown({ content, className = "" }: { content: string; className?: string }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let list: string[] = [];
  let para: string[] = [];
  let key = 0;

  const flushPara = () => {
    if (para.length) {
      blocks.push(
        <p key={key++} className="my-3 leading-7 text-foreground/90">
          {inline(para.join(" "), `p${key}`)}
        </p>
      );
      para = [];
    }
  };
  const flushList = () => {
    if (list.length) {
      blocks.push(
        <ul key={key++} className="my-3 list-disc space-y-1 pl-6 text-foreground/90">
          {list.map((li, idx) => (
            <li key={idx}>{inline(li, `li${key}-${idx}`)}</li>
          ))}
        </ul>
      );
      list = [];
    }
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (/^###\s+/.test(line)) {
      flushPara(); flushList();
      blocks.push(<h3 key={key++} className="mt-6 font-serif text-lg font-bold">{inline(line.replace(/^###\s+/, ""), `h3${key}`)}</h3>);
    } else if (/^##\s+/.test(line)) {
      flushPara(); flushList();
      blocks.push(<h2 key={key++} className="mt-8 font-serif text-2xl font-bold">{inline(line.replace(/^##\s+/, ""), `h2${key}`)}</h2>);
    } else if (/^#\s+/.test(line)) {
      flushPara(); flushList();
      blocks.push(<h1 key={key++} className="mt-8 font-serif text-3xl font-bold">{inline(line.replace(/^#\s+/, ""), `h1${key}`)}</h1>);
    } else if (/^>\s+/.test(line)) {
      flushPara(); flushList();
      blocks.push(
        <blockquote key={key++} className="my-4 border-l-4 border-accent/50 pl-4 italic text-muted-foreground">
          {inline(line.replace(/^>\s+/, ""), `q${key}`)}
        </blockquote>
      );
    } else if (/^[-*]\s+/.test(line)) {
      flushPara();
      list.push(line.replace(/^[-*]\s+/, ""));
    } else if (line.trim() === "") {
      flushPara(); flushList();
    } else {
      flushList();
      para.push(line);
    }
  }
  flushPara();
  flushList();

  return <div className={className}>{blocks}</div>;
}
