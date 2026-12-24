import { Faq, Inline, Sections, type Section } from "./PageBits";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import type { NativeRouteProps } from "./registry";

// Guide archetype: same family as PricingPage — same header, footer,
// fst-narrow container, Section/Faq components, no new look.
export default function GuidePage({ content, config }: NativeRouteProps) {
  const primaryCta = content.ctas.find((c) => c.primary) ?? content.ctas[0];
  return (
    <>
      <SiteHeader config={config} />
      <main id="main" className="fst-page">
        <div className="fst-narrow">
          <header className="fst-section">
            <h1 className="fst-h1">{content.h1}</h1>
            <p className="fst-page-lead">
              <Inline text={content.heroText ?? content.description ?? ""} />
            </p>
            {primaryCta ? (
              <p>
                <a className="fst-btn" href={primaryCta.href}>
                  {primaryCta.label}
                </a>
              </p>
            ) : null}
          </header>
          <Sections sections={content.sections as unknown as Section[]} />
          <section className="fst-section fst-closing">
            <h2>Related pages</h2>
            <ul className="fst-items">
              <li>
                <strong>
                  <a href="/">Face Shape Test</a>
                </strong>
                <p>Take the free quiz to learn your shape in about 2 minutes.</p>
              </li>
              <li>
                <strong>
                  <a href="/pricing/">Pricing</a>
                </strong>
                <p>Personalized style reports once you know your shape.</p>
              </li>
            </ul>
          </section>
          <Faq faq={content.faq as never} />
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
