import type { ReactNode } from "react";

export function Inline({ text }: { text: string }) {
  // Render inline [label](href) markdown links as real anchors; ~~strike~~ as <del>.
  const nodes: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) nodes.push(<span key={key++}>{text.slice(last, m.index)}</span>);
    nodes.push(
      <a key={key++} href={m[2]}>
        {m[1]}
      </a>,
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) nodes.push(<span key={key++}>{text.slice(last)}</span>);
  const parts: ReactNode[] = nodes.flatMap((n): ReactNode[] =>
    typeof n === "object" && n !== null && "props" in n && typeof (n as { props: { children?: unknown } }).props.children === "string"
      ? String((n as { props: { children?: unknown } }).props.children).split(/(~~[^~]+~~)/g).map((p, i): ReactNode =>
          p.startsWith("~~") && p.endsWith("~~") && p.length > 4 ? (
            <del key={`${key++}-d${i}`}>{p.slice(2, -2)}</del>
          ) : (
            <span key={`${key++}-s${i}`}>{p}</span>
          ),
        )
      : [n],
  );
  return <>{parts}</>;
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

export function SectionBody({ s }: { s: Section }) {
  return (
    <>
      {s.body ? <p className="fst-section__lead"><Inline text={s.body} /></p> : null}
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
                      <td key={j}><Inline text={cell} /></td>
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
