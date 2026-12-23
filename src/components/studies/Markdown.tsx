import type { ReactNode } from "react";

/**
 * Minimal markdown → React for the study content.
 * Supports: # / ## / ### headings, - bullets, **bold**, *italic*,
 * blank-line paragraphs. Deliberately small for the LLM's known output.
 */
export function Markdown({ source }: { source: string }) {
  if (!source) return null;

  const lines = source.split("\n");
  const blocks: ReactNode[] = [];
  let para: string[] = [];
  let bullets: string[] = [];

  const flushPara = () => {
    if (para.length === 0) return;
    blocks.push(
      <p key={`p-${blocks.length}`} className="mb-3 text-[14px] leading-relaxed text-zinc-700 dark:text-zinc-300">
        {renderInline(para.join(" "))}
      </p>
    );
    para = [];
  };

  const flushBullets = () => {
    if (bullets.length === 0) return;
    blocks.push(
      <ul key={`ul-${blocks.length}`} className="mb-3 list-disc space-y-1 pl-5 text-[14px] leading-relaxed text-zinc-700 dark:text-zinc-300">
        {bullets.map((b, i) => (
          <li key={i}>{renderInline(b)}</li>
        ))}
      </ul>
    );
    bullets = [];
  };

  for (const raw of lines) {
    const line = raw.trimEnd();

    const h3 = line.match(/^###\s+(.*)$/);
    const h2 = line.match(/^##\s+(.*)$/);
    const h1 = line.match(/^#\s+(.*)$/);

    if (h1) {
      flushPara(); flushBullets();
      blocks.push(
        <h1 key={`h1-${blocks.length}`} className="mb-2 mt-1 font-serif text-[24px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          {renderInline(h1[1])}
        </h1>
      );
      continue;
    }
    if (h2) {
      flushPara(); flushBullets();
      blocks.push(
        <h2 key={`h2-${blocks.length}`} className="mb-2 mt-1 font-serif text-[20px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          {renderInline(h2[1])}
        </h2>
      );
      continue;
    }
    if (h3) {
      flushPara(); flushBullets();
      blocks.push(
        <h3 key={`h3-${blocks.length}`} className="mb-1.5 mt-3 text-[12px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          {renderInline(h3[1])}
        </h3>
      );
      continue;
    }

    const bullet = line.match(/^\s*[-*]\s+(.*)$/);
    if (bullet) {
      flushPara();
      bullets.push(bullet[1]);
      continue;
    }

    if (line.trim() === "") {
      flushPara();
      flushBullets();
      continue;
    }

    flushBullets();
    para.push(line);
  }
  flushPara();
  flushBullets();

  return <div>{blocks}</div>;
}

function renderInline(text: string): ReactNode {
  const nodes: ReactNode[] = [];
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  parts.forEach((part, i) => {
    if (!part) return;
    if (/^\*\*[^*]+\*\*$/.test(part)) {
      nodes.push(
        <strong key={i} className="font-semibold text-zinc-900 dark:text-zinc-100">
          {part.slice(2, -2)}
        </strong>
      );
    } else if (/^\*[^*]+\*$/.test(part)) {
      nodes.push(<em key={i} className="italic">{part.slice(1, -1)}</em>);
    } else {
      nodes.push(part);
    }
  });
  return nodes;
}