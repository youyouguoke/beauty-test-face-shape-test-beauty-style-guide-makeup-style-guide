import type { ReactNode } from "react";

// Bare internal paths written in the copy ("see /makeup-for-your-face-shape/")
// become real links at render time, so a reader is never shown a raw path.
const BARE_PATH_RE = /(^|[\s(])(\/[a-z0-9][a-z0-9-]*\/)(?=[\s.,;:)]|$)/g;

function linkifyBarePaths(text: string, keyBase: string): ReactNode[] {
  const parts: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  BARE_PATH_RE.lastIndex = 0;
  while ((m = BARE_PATH_RE.exec(text))) {
    const lead = m[1];
    const path = m[2];
    const start = m.index + lead.length;
    if (start > last) parts.push(<span key={`${keyBase}-p${k++}`}>{text.slice(last, start)}</span>);
    parts.push(
      <a key={`${keyBase}-a${k++}`} href={path}>
        {path}
      </a>,
    );
    last = start + path.length;
  }
  if (last < text.length) parts.push(<span key={`${keyBase}-p${k++}`}>{text.slice(last)}</span>);
  return parts.length ? parts : [<span key={keyBase}>{text}</span>];
}

function decoratePlain(text: string, keyBase: string): ReactNode[] {
  // **bold** becomes <strong>; ~~strike~~ becomes <del>. Links are already split out.
  const chunks = text.split(/(\*\*[^*]+\*\*|~~[^~]+~~)/g);
  return chunks.map((p, i): ReactNode => {
    if (p.startsWith("**") && p.endsWith("**") && p.length > 4) {
      return <strong key={`${keyBase}-b${i}`}>{p.slice(2, -2)}</strong>;
    }
    if (p.startsWith("~~") && p.endsWith("~~") && p.length > 4) {
      return <del key={`${keyBase}-d${i}`}>{p.slice(2, -2)}</del>;
    }
    return <span key={`${keyBase}-s${i}`}>{...linkifyBarePaths(p, `${keyBase}-l${i}`)}</span>;
  });
}

export function Inline({ text }: { text: string }) {
  // Render inline [label](href) markdown links as real anchors, **bold** as <strong>, ~~strike~~ as <del>.
  const nodes: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) nodes.push(...decoratePlain(text.slice(last, m.index), `k${key++}`));
    nodes.push(
      <a key={key++} href={m[2]}>
        {m[1]}
      </a>,
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) nodes.push(...decoratePlain(text.slice(last), `k${key++}`));
  return <>{nodes}</>;
}

export type Section = {
  id: string;
  title: string;
  body?: string;
  items?: { title: string; body: string }[];
  steps?: { title: string; body: string }[];
  table?: {
    caption?: string;
    columns?: string[];
    rows: { cells: string[]; status?: string; recordKey?: string }[];
  };
};

function parseBlocks(body: string): ReactNode[] {
  const blocks = body.split(/\n\n+/);
  return blocks.map((block, i) => {
    const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
    if (lines.length && lines.every((line) => line.startsWith("- "))) {
      return (
        <ul key={i} className="fst-items">
          {lines.map((line) => (
            <li key={line}>
              <Inline text={line.slice(2)} />
            </li>
          ))}
        </ul>
      );
    }
    if (lines.length >= 2 && lines.every((line) => line.startsWith("|") && line.endsWith("|"))) {
      const cells = (line: string) => line.slice(1, -1).split("|").map((cell) => cell.trim());
      const header = cells(lines[0]);
      const data = lines.slice(1).filter((line) => !/^\|\s*-+/.test(line)).map(cells);
      return (
        <div key={i} className="ss-scroll">
          <table className="fst-table">
            <thead>
              <tr>
                {header.map((cell) => (
                  <th key={cell} scope="col">
                    <Inline text={cell} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, c) => (
                    <td key={c} data-label={header[c] ?? ""}>
                      <Inline text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    return (
      <p key={i} className={i === 0 ? "fst-section__lead" : undefined}>
        <Inline text={block} />
      </p>
    );
  });
}

export function SectionBody({ s }: { s: Section }) {
  return (
    <>
      {s.body ? parseBlocks(s.body) : null}
      {s.steps ? (
        <ol className="fst-steps">
          {s.steps.map((st) => (
            <li key={st.title}>
              <strong>{st.title}</strong>
              <p><Inline text={st.body} /></p>
            </li>
          ))}
        </ol>
      ) : null}
      {s.items ? (
        <ul className="fst-items">
          {s.items.map((it) => (
            <li key={it.title}>
              <strong>{it.title}</strong>
              <p><Inline text={it.body} /></p>
            </li>
          ))}
        </ul>
      ) : null}
      {s.table ? (
        <>
          <div className="ss-scroll">
            <table className="fst-table">
              {s.table.caption ? <caption>{s.table.caption}</caption> : null}
              {s.table.columns ? (
                <thead>
                  <tr>
                    {s.table.columns.map((c) => (
                      <th key={c} scope="col">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
              ) : null}
              <tbody>
                {s.table.rows.map((r, i) => (
                  <tr key={i}>
                    {r.cells.map((cell, j) => (
                      <td key={j} data-label={s.table?.columns?.[j] ?? ""}>
                        <Inline text={cell} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {s.table.rows.some((r) => r.recordKey?.includes("lastCheckedAt")) ? (
            <p className="fst-small">
              Checked <time dateTime="2026-12-24">24 Dec 2026</time>.
            </p>
          ) : null}
        </>
      ) : null}
    </>
  );
}

export function Sections({ sections }: { sections: Section[] }) {
  return (
    <>
      {sections.map((s) => (
        <section key={s.id} id={s.id} className="fst-section">
          <h2>{s.title}</h2>
          <SectionBody s={s} />
        </section>
      ))}
    </>
  );
}

export function Faq({ faq }: { faq: { question: string; answer: string }[] }) {
  if (!faq?.length) return null;
  return (
    <section id="faq" className="fst-section">
      <h2>FAQ</h2>
      {faq.map((f) => (
        <details key={f.question} className="fst-faq">
          <summary>{f.question}</summary>
          <p><Inline text={f.answer} /></p>
        </details>
      ))}
    </section>
  );
}



export function Lead({ children }: { children: ReactNode }) {
  return <p className="fst-page-lead">{children}</p>;
}
