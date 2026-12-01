"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

const links = [
  ["/news", "News"],
  ["/glossary", "Glossary"],
  ["/tutorial", "Tutorials"],
  ["/tools", "Tools"],
  ["/about", "About"],
] as const;

export function Header() {
  const pathname = usePathname();
  const menuId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    if (!open && !searchOpen) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        const returnTarget = open ? buttonRef : searchButtonRef;
        setOpen(false);
        setSearchOpen(false);
        returnTarget.current?.focus();
      }
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open, searchOpen]);

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <header className="site-header">
        <div className="container header-inner">
          <Link className="brand" href="/" aria-label="Dawn of Talos home">
            <Image src="/assets/images/legacy-home/logo-large.png" alt="Dawn of Talos" width={250} height={82} priority />
          </Link>
          <button ref={buttonRef} className="menu-toggle" type="button" aria-expanded={open} aria-controls={menuId} onClick={() => setOpen(!open)}>
            <span>Menu</span><span className="menu-icon" aria-hidden="true">☰</span>
          </button>
          <nav id={menuId} className={`main-nav ${open ? "is-open" : ""}`} aria-label="Primary navigation" onClick={(event) => {
            if ((event.target as Element).closest("a")) setOpen(false);
          }}>
            {links.map(([href, label]) => {
              const active = pathname === href || pathname.startsWith(`${href}/`);
              return <Link href={href} aria-current={active ? "page" : undefined} key={href}>{label}</Link>;
            })}
            <div className={`nav-search ${searchOpen ? "nav-search--open" : ""}`}>
              <button ref={searchButtonRef} className="nav-search-toggle" type="button" aria-label={searchOpen ? "Close search" : "Open search"} aria-expanded={searchOpen} aria-controls="nav-search-form" onClick={() => {
                setSearchOpen(!searchOpen);
                if (!searchOpen) requestAnimationFrame(() => searchInputRef.current?.focus());
              }}>
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" fill="none" stroke="currentColor" strokeWidth="2"/><path d="m16 16 5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              </button>
              <form id="nav-search-form" action="/search" method="get" role="search" onKeyDown={(event) => {
                if (event.key === "Escape") { setSearchOpen(false); searchButtonRef.current?.focus(); }
              }}>
                <label className="sr-only" htmlFor="nav-search-input">Search all posts</label>
                <input ref={searchInputRef} id="nav-search-input" name="q" type="search" placeholder="Search all posts" minLength={2} required tabIndex={searchOpen ? 0 : -1} />
                <button type="submit" tabIndex={searchOpen ? 0 : -1}>Go</button>
              </form>
            </div>
          </nav>
        </div>
      </header>
    </>
  );
}
