"use client";

import { useState } from "react";

type NavLink = { label: string; href: string };

export default function MobileNav({ links }: { links: NavLink[] }) {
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
        {open ? "Close" : "Menu"}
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
      </nav>
    </>
  );
}
