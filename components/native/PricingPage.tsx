import { Faq, Inline, Sections, type Section } from "./PageBits";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import type { NativeRouteProps } from "./registry";

function formatUpdated(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export default function PricingPage({ content, config }: NativeRouteProps) {
  const plans = content.sections.find((s) => s.id === "plans");
  const updated = config.routes.find((route) => route.path === "/pricing/")?.lastModified;
  return (
    <>
      <SiteHeader config={config} />
      <main id="main" className="fst-page">
        <div className="fst-narrow">
          <header className="fst-section">
            <h1 className="fst-h1">{content.h1}</h1>
            <p className="fst-page-lead">
              The photo test is free. The plans are for personalized style reports.
            </p>
            {updated ? (
              <p className="fst-updated">
                <time dateTime={updated}>Last updated {formatUpdated(updated)}</time>
              </p>
            ) : null}
          </header>
          {plans ? (
            <section id="plans" className="fst-section">
              <h2>{plans.title}</h2>
              <p className="fst-section__lead">
                <Inline text={plans.body} />
              </p>
              <div className="fst-plan-grid">
                {plans.items?.map((p) => (
                  <div key={p.title} className="fst-plan">
                    <h3>{p.title}</h3>
                    <p>
                      <Inline text={p.body} />
                    </p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}
          <Sections
            sections={
              content.sections.filter((s) => s.id !== "plans") as unknown as Section[]
            }
          />
          <section className="fst-section fst-closing">
            <h2>Start free</h2>
            <p>Score a front-facing photo now. No account needed.</p>
            <a className="fst-btn" href="/">
              Use the free photo test
            </a>
          </section>
          <Faq faq={content.faq as never} />
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
