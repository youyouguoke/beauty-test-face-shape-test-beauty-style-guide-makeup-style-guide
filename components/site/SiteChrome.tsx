"use client";

import { usePathname } from "next/navigation";
import { uiStringsFor } from "@/lib/ui-strings";
import MobileNav from "./MobileNav";
import { AccountArea } from "@/components/AccountArea";
import { SiteEvents } from "@/components/SiteEvents";

type NavLink = { label: string; href: string };
type FooterGroup = { title: string; links: NavLink[] };
type ChromeConfig = {
  brandName: string;
  brandLogo?: string | null | undefined;
  language: string;
  nav: NavLink[];
  footerGroups?: FooterGroup[];
  footerNote?: string | null;
};

export function SiteHeader({
  config,
  currentPath,
}: {
  config: ChromeConfig;
  currentPath?: string;
}) {
  const pathname = usePathname();
  const path = currentPath ?? pathname ?? "/";
  const t = uiStringsFor(config.language);
  const links = config.nav.filter((l) => l.href !== "/");
  return (
    <>
      <a className="ss-skip" href="#main">
        {t.skipToContent}
      </a>
      <header className="fst-header">
        <div className="fst-header__inner">
          <a className="fst-brand" href="/" aria-label={config.brandName}>
            {config.brandLogo ? (
              <img className="fst-brand__mark" src={config.brandLogo} alt="" width={32} height={32} />
            ) : null}
            <span>{config.brandName}</span>
          </a>
          <nav className="fst-nav" aria-label="Main">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                aria-current={path === l.href ? "page" : undefined}
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className="fst-header__account">
            <AccountArea />
          </div>
          <MobileNav links={links} menuOpen={t.menuOpen} menuClose={t.menuClose}>
            <AccountArea layout="list" />
          </MobileNav>
        </div>
      </header>
      <SiteEvents />
    </>
  );
}

export function SiteFooter({ config }: { config: ChromeConfig }) {
  return (
    <footer className="fst-footer">
      <div className="fst-footer__inner">
        <div className="fst-footer__groups">
          {(config.footerGroups ?? []).map((g) => (
            <div key={g.title} className="fst-footer__group">
              <h2 className="fst-footer__title">{g.title}</h2>
              <ul>
                {g.links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href}>{l.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="fst-footer__note">{config.footerNote}</p>
        <p className="fst-footer__smallprint">
          © {new Date().getFullYear()} {config.brandName}
        </p>
      </div>
    </footer>
  );
}
