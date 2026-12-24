import { Faq, JsonLd, Sections, type Section } from "./PageBits";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import ContactForm from "./ContactForm";
import type { NativeRouteProps } from "./registry";

export default function ContactPage({ content, config }: NativeRouteProps) {
  return (
    <>
      <SiteHeader config={config} path="/contact/" />
      <main id="main" className="fst-page">
        <div className="fst-narrow">
          <header className="fst-section">
            <h1 className="fst-h1">{content.h1}</h1>
            {content.heroText ? (
              <p className="fst-page-lead">{content.heroText}</p>
            ) : null}
          </header>
          <ContactForm />
          <Sections sections={content.sections as unknown as Section[]} />
          <Faq faq={content.faq as never} />
        </div>
      </main>
      <SiteFooter config={config} />
      <JsonLd data={content.schema} />
    </>
  );
}
