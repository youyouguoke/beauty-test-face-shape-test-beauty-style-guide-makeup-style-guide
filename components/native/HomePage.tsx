import { FaceShapeTool } from "@/components/native/FaceShapeTool";
import { Inline, Sections, type Section } from "@/components/native/PageBits";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import type { SiteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";

type HomeContent = {
  h1?: string;
  heroText?: string;
  sections?: Section[];
  faq?: { question: string; answer: string }[];
};

export default function HomePage({ content, config }: { content: HomeContent; config: SiteConfig }) {
  const sections = content.sections ?? [];
  const faq = content.faq ?? [];
  const ui = uiStringsFor(config.language);
  return (
    <div className="fst-shell">
      <SiteHeader config={config} />
      <main id="main" className="fst-page">
        <div className="fst-stage" id="tool">
          <h1>{content.h1}</h1>
          <FaceShapeTool ui={ui} />
        </div>
        <div className="fst-narrow">
          {content.heroText ? (
            <p className="fst-page-lead"><Inline text={content.heroText} /></p>
          ) : null}
          <Sections sections={sections} />
          {faq.length ? (
            <section className="fst-section" id="faq">
              <h2>Questions</h2>
              <div className="fst-faq">
                {faq.map((item) => (
                  <details key={item.question}>
                    <summary>{item.question}</summary>
                    <p><Inline text={item.answer} /></p>
                  </details>
                ))}
              </div>
            </section>
          ) : null}
          <p className="fst-back">
            <a href="#tool">Test my face shape</a>
          </p>
        </div>
      </main>
      <SiteFooter config={config} />
    </div>
  );
}
