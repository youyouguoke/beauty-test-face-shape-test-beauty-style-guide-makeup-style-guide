import { Faq, Inline, SectionBody, type Section } from "./PageBits";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import type { NativeRouteProps } from "./registry";

function findSection(sections: Section[], id: string) {
  return sections.find((s) => s.id === id);
}

export default function MakeupPage({ content, config, route }: NativeRouteProps) {
  const sections = content.sections as unknown as Section[];
  const answer = findSection(sections, "answer");
  const byShape = findSection(sections, "by-shape");
  const bring = findSection(sections, "what-to-bring");
  const close = findSection(sections, "close");
  const path = route?.path ?? "/makeup-for-your-face-shape/";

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
          {byShape ? (
            <section id={byShape.id} className="fst-section">
              <h2>{byShape.title}</h2>
              <SectionBody s={byShape} />
            </section>
          ) : null}
          {bring ? (
            <section id={bring.id} className="fst-section">
              <h2>{bring.title}</h2>
              <SectionBody s={bring} />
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
