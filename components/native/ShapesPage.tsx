import { Faq, Inline, SectionBody, type Section } from "./PageBits";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import type { NativeRouteProps } from "./registry";

function findSection(sections: Section[], id: string) {
  return sections.find((s) => s.id === id);
}

export default function ShapesPage({ content, config, route }: NativeRouteProps) {
  const sections = content.sections as unknown as Section[];
  const answer = findSection(sections, "answer");
  const theShapes = findSection(sections, "the-shapes");
  const howToRead = findSection(sections, "how-to-read-a-name");
  const close = findSection(sections, "close");
  const path = route?.path ?? "/face-shapes-explained/";

  return (
    <>
      <SiteHeader config={config} currentPath={path} />
      <main id="main" className="fst-page">
        <div className="fst-narrow">
          <header className="fst-section">
            <h1 className="fst-h1">{content.h1}</h1>
            {content.heroText ? <p className="fst-page-lead"><Inline text={content.heroText} /></p> : null}
          </header>
          {answer ? (
            <section id={answer.id} className="fst-section">
              <h2>{answer.title}</h2>
              <SectionBody s={answer} />
            </section>
          ) : null}
          {theShapes ? (
            <section id={theShapes.id} className="fst-section">
              <h2>{theShapes.title}</h2>
              <SectionBody s={theShapes} />
              <ol className="fst-shape-row" aria-label="The six shapes">
                {(theShapes.items ?? []).map((item) => (
                  <li key={item.title} className="fst-shape-chip" data-shape={item.title.toLowerCase()}>
                    <ShapeMark name={item.title} />
                    <strong>{item.title}</strong>
                    <p><Inline text={item.body} /></p>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
          {howToRead ? (
            <section id={howToRead.id} className="fst-section">
              <h2>{howToRead.title}</h2>
              <SectionBody s={howToRead} />
            </section>
          ) : null}
          {close ? (
            <section id={close.id} className="fst-section">
              <h2>{close.title}</h2>
              <SectionBody s={close} />
              <p>
                <a className="fst-btn" href="/">
                  Find my face shape
                </a>
              </p>
            </section>
          ) : null}
          <Faq faq={content.faq as never} />
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}

function ShapeMark({ name }: { name: string }) {
  const key = name.toLowerCase();
  const d =
    key === "round"
      ? "M40 8c16 0 28 14 28 32s-12 32-28 32S12 58 12 40 24 8 40 8z"
      : key === "square"
        ? "M18 12h44v56H18z"
        : key === "heart"
          ? "M40 72 16 40c-8-12 2-28 16-24 4 2 8 8 8 8s4-6 8-8c14-4 24 12 16 24z"
          : key === "oblong"
            ? "M26 6h28v68H26z"
            : key === "diamond"
              ? "M40 6 68 40 40 74 12 40z"
              : "M40 6c14 0 24 10 26 24 2 16-6 28-12 38-4 6-8 8-14 8s-10-2-14-8c-6-10-14-22-12-38C16 16 26 6 40 6z";
  return (
    <svg className="fst-shape-mark" viewBox="0 0 80 80" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
