import { Faq, Inline, SectionBody, type Section } from "./PageBits";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import type { NativeRouteProps } from "./registry";

function findSection(sections: Section[], id: string) {
  return sections.find((s) => s.id === id);
}

export default function DeterminePage({ content, config, route }: NativeRouteProps) {
  const sections = content.sections as unknown as Section[];
  const answer = findSection(sections, "answer");
  const measurements = findSection(sections, "measurements");
  const worked = findSection(sections, "worked-example");
  const slips = findSection(sections, "when-a-reading-slips");
  const after = findSection(sections, "after-the-name");
  const close = findSection(sections, "close");
  const path = route?.path ?? "/how-to-determine-your-face-shape/";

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
          {measurements ? (
            <section id={measurements.id} className="fst-section">
              <h2>{measurements.title}</h2>
              <SectionBody s={measurements} />
            </section>
          ) : null}
          {worked ? (
            <section id={worked.id} className="fst-section fst-example">
              <h2>{worked.title}</h2>
              <SectionBody s={worked} />
              <p className="fst-example__tape" aria-hidden="true">
                <span>13</span>
                <span>14</span>
                <span>12</span>
                <span>19 cm</span>
              </p>
            </section>
          ) : null}
          {slips ? (
            <section id={slips.id} className="fst-section">
              <h2>{slips.title}</h2>
              <SectionBody s={slips} />
            </section>
          ) : null}
          {after ? (
            <section id={after.id} className="fst-section">
              <h2>{after.title}</h2>
              <SectionBody s={after} />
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
