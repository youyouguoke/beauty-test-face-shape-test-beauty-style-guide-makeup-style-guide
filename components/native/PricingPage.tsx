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
      <SiteHeader config={config} currentPath="/pricing/" />
      <main id="main" className="fst-page">
        <div className="fst-narrow">
          <header className="fst-section">
            <h1 className="fst-h1">{content.h1}</h1>
            {content.heroText ? (
              <p className="fst-page-lead">
                <Inline text={content.heroText} />
              </p>
            ) : null}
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
          <Faq faq={content.faq as never} />
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
