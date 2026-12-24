import { Faq, Sections, type Section } from "./PageBits";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import ContactForm from "./ContactForm";
import type { NativeRouteProps } from "./registry";

export default function ContactPage({ content, config }: NativeRouteProps) {
  return (
    <>
      <SiteHeader config={config} />
      <main id="main" className="fst-page">
        <div className="fst-narrow">
          <header className="fst-section">
            <h1 className="fst-h1">{content.h1}</h1>
            {content.heroText ? (
              <p className="fst-page-lead">{renderCopy(content.heroText)}</p>
            ) : null}
          </header>
          <ContactForm />
          <Sections sections={content.sections as unknown as Section[]} />
          <Faq faq={content.faq as never} />
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}


function renderCopy(value: string) {
  const text = String(value ?? "");
  const chunks = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g);
  return chunks.map((chunk, index) => {
    const bold = /^\*\*([^*]+)\*\*$/.exec(chunk);
    if (bold) return <strong key={index}>{bold[1]}</strong>;
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(chunk);
    if (!link) return chunk;
    const label = link[1];
    const href = link[2];
    if (href.startsWith("https://")) {
      return <a key={index} href={href} data-prose-link="" rel="nofollow noopener" target="_blank">{label}</a>;
    }
    return <a key={index} href={href} data-prose-link="">{label}</a>;
  });
}
