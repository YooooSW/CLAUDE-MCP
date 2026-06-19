"use client";

import { useState } from "react";

type Block =
  | { type: "h2"; text: string }
  | { type: "p"; text: string; lead?: boolean }
  | { type: "quote"; text: string }
  | { type: "ol"; items: string[] }
  | { type: "ul"; items: string[] }
  | { type: "checklist"; items: string[] }
  | { type: "table"; header: string[]; rows: string[][] };

function parseTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());
}

function isTableSeparator(line: string): boolean {
  return /^\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)+\|?\s*$/.test(line.trim());
}

function parse(md: string): Block[] {
  const lines = md.split("\n");
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const raw = lines[i];
    const line = raw.trimEnd();

    if (!line.trim()) {
      i++;
      continue;
    }

    // ## h2
    if (line.startsWith("## ")) {
      blocks.push({ type: "h2", text: line.slice(3).trim() });
      i++;
      continue;
    }

    // > blockquote
    if (line.startsWith("> ")) {
      const parts: string[] = [line.slice(2).trim()];
      i++;
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        parts.push(lines[i].trim().slice(2).trim());
        i++;
      }
      blocks.push({ type: "quote", text: parts.join(" ") });
      continue;
    }

    // [checklist] 마커 다음 - 리스트
    if (line.trim() === "[checklist]") {
      i++;
      const items: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("- ")) {
        items.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push({ type: "checklist", items });
      continue;
    }

    // markdown table: |col|col|  +  next line ---
    if (line.trim().startsWith("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const header = parseTableRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(parseTableRow(lines[i]));
        i++;
      }
      blocks.push({ type: "table", header, rows });
      continue;
    }

    // ordered list
    if (/^\d+\.\s/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s/, ""));
        i++;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    // unordered list
    if (line.trim().startsWith("- ")) {
      const items: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("- ")) {
        items.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    // [lead] 표시된 첫 단락
    if (line.startsWith("[lead]")) {
      blocks.push({ type: "p", text: line.slice(6).trim(), lead: true });
      i++;
      continue;
    }

    blocks.push({ type: "p", text: line.trim() });
    i++;
  }
  return blocks;
}

function renderInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-[var(--ink)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function Checklist({ items }: { items: string[] }) {
  const [on, setOn] = useState<Set<number>>(new Set());
  return (
    <ul className="checklist">
      {items.map((it, idx) => (
        <li
          key={idx}
          className={on.has(idx) ? "on" : ""}
          onClick={() =>
            setOn((s) => {
              const next = new Set(s);
              if (next.has(idx)) next.delete(idx);
              else next.add(idx);
              return next;
            })
          }
        >
          {renderInline(it)}
        </li>
      ))}
    </ul>
  );
}

export function PostBody({ markdown }: { markdown: string }) {
  const blocks = parse(markdown);
  return (
    <div className="body">
      {blocks.map((block, i) => {
        if (block.type === "h2") {
          return <h2 key={i}>{block.text}</h2>;
        }
        if (block.type === "quote") {
          return (
            <blockquote key={i} className="pull">
              {renderInline(block.text)}
            </blockquote>
          );
        }
        if (block.type === "ol") {
          return (
            <ol key={i}>
              {block.items.map((it, j) => (
                <li key={j}>{renderInline(it)}</li>
              ))}
            </ol>
          );
        }
        if (block.type === "ul") {
          return (
            <ul key={i}>
              {block.items.map((it, j) => (
                <li key={j}>{renderInline(it)}</li>
              ))}
            </ul>
          );
        }
        if (block.type === "checklist") {
          return <Checklist key={i} items={block.items} />;
        }
        if (block.type === "table") {
          return (
            <figure key={i} className="data-table">
              <table>
                <thead>
                  <tr>
                    {block.header.map((h, j) => (
                      <th key={j}>{renderInline(h)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, j) => (
                    <tr key={j}>
                      {row.map((cell, k) => (
                        <td key={k}>{renderInline(cell)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </figure>
          );
        }
        return (
          <p key={i} className={block.lead ? "lead" : undefined}>
            {renderInline(block.text)}
          </p>
        );
      })}
    </div>
  );
}
