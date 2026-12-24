import type { ReactNode } from "react";

export function Inline({ text }: { text: string }) {
  const parts = text.split(/(~~[^~]+~~)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("~~") && p.endsWith("~~") && p.length > 4 ? (
          <del key={i}>{p.slice(2, -2)}</del>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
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

export function JsonLd({ data }: { data: unknown }) {
  if (!data) return null;
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function Lead({ children }: { children: ReactNode }) {
  return <p className="fst-page-lead">{children}</p>;
}
