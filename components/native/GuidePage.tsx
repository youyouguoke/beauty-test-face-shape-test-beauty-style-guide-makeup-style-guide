import { Faq, Inline, Sections, type Section } from "./PageBits";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import type { NativeRouteProps } from "./registry";

// Guide archetype: same family as PricingPage — same header, footer,
// fst-narrow container, Section/Faq components, no new look.
export default function GuidePage({ content, config, route }: NativeRouteProps) {
  const primaryCta = content.ctas.find((c) => c.primary) ?? content.ctas[0];
  // The hero text of this guide lives in the body prose, not the page header.
  const heroInBody = route?.path === "/eyebrows-for-your-face-shape/";
  const heroParagraph = (
    <p className="fst-page-lead">
      <Inline text={content.heroText ?? content.description ?? ""} />
    </p>
  );
  // The sibling guide: each guide links back to the other where the reader needs it.
  const isShapeGuide = route?.path === "/face-shapes-explained/";
  const sibling = isShapeGuide
    ? { label: "Makeup for Your Face Shape", href: "/makeup-for-your-face-shape/", blurb: "What to wear once you know your shape — product-by-product looks." }
    : { label: "Face Shapes Explained", href: "/face-shapes-explained/", blurb: "The full guide to every face shape, its proportions and mix-ups." };
  // The measuring guide: the manual counterpart to the quiz, linked from both
  // sibling guides' Related pages list.
  const measureGuide =
    route?.path === "/how-to-determine-your-face-shape/"
      ? null
      : { label: "How to Determine Your Face Shape", href: "/how-to-determine-your-face-shape/", blurb: "Measure your forehead, cheekbones, jawline and face length at home, then read the numbers." };
  return (
    <>
      <SiteHeader config={config} />
      <main id="main" className="fst-page">
        <div className="fst-narrow">
          <header className="fst-section">
            <h1 className="fst-h1">{content.h1}</h1>
            {heroInBody ? null : heroParagraph}
            {primaryCta ? (
              <p>
                <a className="fst-btn" href={primaryCta.href}>
                  {primaryCta.label}
                </a>
              </p>
            ) : null}
          </header>
          {heroInBody ? heroParagraph : null}
          <Sections sections={content.sections as unknown as Section[]} />
          <section className="fst-section fst-closing">
            <h2>Related pages</h2>
            <ul className="fst-items">
              {measureGuide ? (
                <li>
                  <strong>
                    <a href={measureGuide.href}>{measureGuide.label}</a>
                  </strong>
                  <p>{measureGuide.blurb}</p>
                </li>
              ) : null}
              <li>
                <strong>
                  <a href={sibling.href}>{sibling.label}</a>
                </strong>
                <p>{sibling.blurb}</p>
              </li>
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
