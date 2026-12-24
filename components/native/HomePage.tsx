import { uiStringsFor } from "@/lib/ui-strings";
import FaceShapeQuiz from "./FaceShapeQuiz";
import { Faq, JsonLd, Sections, type Section } from "./PageBits";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import type { NativeRouteProps } from "./registry";

export default function HomePage({ content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const quizHref = "#quiz";
  return (
    <>
      <SiteHeader config={config} path="/" />
      <main id="main" className="fst-page">
        <section id="quiz" className="fst-hero">
          <h1 className="fst-h1">{content.h1}</h1>
          <FaceShapeQuiz strings={t} />
        </section>
        <div className="fst-narrow">
          <Sections sections={(content.sections as unknown as Section[]).slice(0, -1)} />
          <Faq faq={content.faq as never} />
          <section className="fst-closing" id="closing">
            <h2>{content.sections.at(-1)?.title ?? ""}</h2>
            <p>{content.sections.at(-1)?.body ?? ""}</p>
            <a className="fst-btn" href={quizHref}>
              {content.ctas.find((c) => c.primary)?.label ?? content.ctas[0]?.label}
            </a>
          </section>
        </div>
      </main>
      <SiteFooter config={config} />
      <JsonLd data={content.schema} />
    </>
  );
}
