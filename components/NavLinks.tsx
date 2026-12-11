"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

// The header links, with one underline that slides to whichever link you point at and
// settles on where you are: the current page, or on the homepage, the section in view.
const LINKS = [
  { href: "/approach", label: "Our approach" },
  { href: "/about", label: "About" },
  { href: "/#sample", label: "Sample", section: "sample" },
  { href: "/#pricing", label: "Pricing", section: "pricing" },
];

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function NavLinks() {
  const pathname = usePathname();
  const [section, setSection] = useState<string | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const refs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [bar, setBar] = useState<{ x: number; w: number; on: boolean }>({ x: 0, w: 0, on: false });

  // On the homepage, follow the section in view.
  useEffect(() => {
    if (pathname !== "/") {
      setSection(null);
      return;
    }
    const ids = LINKS.flatMap((l) => (l.section ? [l.section] : []));
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.isIntersecting);
        setSection(ids.find((id) => seen.get(id)) ?? null);
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  const active = LINKS.findIndex((l) => (l.section ? pathname === "/" && section === l.section : pathname === l.href || pathname.startsWith(`${l.href}/`)));

  const measure = useCallback(() => {
    const i = hover ?? (active >= 0 ? active : null);
    const el = i === null ? null : refs.current[i];
    if (!el) return setBar((b) => ({ ...b, on: false }));
    setBar({ x: el.offsetLeft, w: el.offsetWidth, on: true });
  }, [hover, active]);

  useIsoLayoutEffect(measure, [measure]);
  useEffect(() => {
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  return (
    <div className="nav-links hide-sm" onMouseLeave={() => setHover(null)}>
      {LINKS.map((l, i) => (
        <Link
          key={l.href}
          href={l.href}
          ref={(el) => {
            refs.current[i] = el;
          }}
          className={`nav-link${i === active ? " active" : ""}`}
          aria-current={i === active ? (l.section ? "location" : "page") : undefined}
          onMouseEnter={() => setHover(i)}
          onFocus={() => setHover(i)}
          onBlur={() => setHover(null)}
        >
          {l.label}
        </Link>
      ))}
      <span className="nav-bar" aria-hidden style={{ transform: `translateX(${bar.x}px)`, width: bar.w, opacity: bar.on ? 1 : 0 }} />
    </div>
  );
}

// The header gains a soft shadow once the page scrolls under it.
export function HeaderShell({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return <header className={`site-header${scrolled ? " scrolled" : ""}`}>{children}</header>;
}
