import { uiStringsFor } from "@/lib/ui-strings";
import FaceShapeQuiz from "./FaceShapeQuiz";
import { Faq, Inline, Sections, type Section } from "./PageBits";
import ContactForm from "./ContactForm";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import type { NativeRouteProps } from "./registry";

export default function HomePage({ content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const quizHref = "#quiz";
  const updated = config.routes.find((route) => route.path === "/")?.lastModified;
  return (
    <>
      <SiteHeader config={config} />
      <main id="main" className="fst-page">
        <section id="quiz" className="fst-hero">
          <h1 className="fst-h1">{content.h1}</h1>
          <FaceShapeQuiz strings={t} />
          {updated ? (
            <p className="fst-updated">
              <time dateTime={updated}>Last updated {updated}</time>
            </p>
          ) : null}
        </section>
        <div className="fst-narrow">
          <Sections sections={(content.sections as unknown as Section[]).slice(0, -1)} />
          <Faq faq={content.faq as never} />
          <section className="fst-section" id="next-step">
            <h2>Know your shape? Get the makeup for it</h2>
            <p>
              Once the test gives you your result, our guide{" "}
              <a href="/makeup-for-your-face-shape/">Makeup for Your Face Shape</a>{" "}
              shows the contour, blush and brow placement for it.
            </p>
          </section>
          <section className="fst-feedback" id="feedback">
            <h2>Questions or feedback?</h2>
            <p>Tell us what worked, what broke, or what you would like the test to cover next.</p>
            <ContactForm />
          </section>
          <section className="fst-closing" id={content.sections.at(-1)?.id ?? "closing"}>
            <h2>{content.sections.at(-1)?.title ?? ""}</h2>
            <p>
              <Inline text={content.sections.at(-1)?.body ?? ""} />
            </p>
            <a className="fst-btn" href={quizHref}>
              {content.ctas.find((c) => c.primary)?.label ?? content.ctas[0]?.label}
            </a>
          </section>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
