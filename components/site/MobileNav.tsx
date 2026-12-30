"use client";

import { useState, type ReactNode } from "react";

type NavLink = { label: string; href: string };

export default function MobileNav({
  links,
  menuOpen,
  menuClose,
  children,
}: {
  links: NavLink[];
  menuOpen: string;
  menuClose: string;
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="fst-menu-btn"
        aria-expanded={open}
        aria-controls="fst-mobile-nav"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? menuClose : menuOpen}
      </button>
      <nav
        id="fst-mobile-nav"
        className={`fst-mobile-nav${open ? " is-open" : ""}`}
        aria-label="Site"
      >
        {links.map((l) => (
          <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
            {l.label}
          </a>
        ))}
        {children}
      </nav>
    </>
  );
}
