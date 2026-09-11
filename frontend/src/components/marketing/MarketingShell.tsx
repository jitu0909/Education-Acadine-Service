"use client";

import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { LegalFooterLinks } from "@/components/legal/LegalFooterLinks";
import { Button } from "@/components/ui/Button";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

const navLinks = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#roles", label: "Portals" },
  { href: "#trust", label: "Why EDVEXA" },
];

export function MarketingHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-all duration-300",
        scrolled
          ? "border-border/80 bg-white/95 shadow-sm backdrop-blur-md"
          : "border-transparent bg-white/60 backdrop-blur-sm"
      )}
    >
      <div className="marketing-section flex h-14 min-w-0 items-center justify-between gap-2 sm:h-16 sm:gap-3">
        <div className="min-w-0 shrink">
          <div className="sm:hidden">
            <Logo showTagline size="sm" href="/" />
          </div>
          <div className="hidden sm:block">
            <Logo showTagline size="md" href="/" />
          </div>
        </div>
        <nav className="hidden items-center gap-8 text-sm font-semibold text-muted-foreground md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-primary"
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <Link href="/login" className="hidden sm:block">
            <Button variant="ghost" size="sm">
              Sign in
            </Button>
          </Link>
          <Link href="/login">
            <Button size="sm" className="px-3 shadow-soft sm:px-4">
              <span className="sm:hidden">Start</span>
              <span className="hidden sm:inline">Get started</span>
            </Button>
          </Link>
          <button
            type="button"
            className="rounded-xl p-2.5 text-muted-foreground hover:bg-slate-50 md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav className="border-t border-border bg-white px-4 py-3 md:hidden">
          <ul className="space-y-1">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-muted-foreground hover:bg-slate-50 hover:text-primary"
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <Link
                href="/login"
                className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-primary hover:bg-slate-50"
                onClick={() => setMenuOpen(false)}
              >
                Sign in
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}

export function MarketingFooter() {
  return (
    <footer className="bg-[linear-gradient(135deg,#0c4a6e_0%,#0369a1_100%)] text-white">
      <div className="marketing-section py-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div>
            <Logo size="sm" variant="light" />
            <p className="mt-3 max-w-sm text-sm text-sky-100">
              {BRAND.description}
            </p>
          </div>
          <div className="text-left md:text-right">
            <p className="text-sm font-semibold text-white">{BRAND.tagline}</p>
            <p className="mt-1 text-xs text-sky-200">
              © {new Date().getFullYear()} {BRAND.name}
            </p>
          </div>
        </div>
        <LegalFooterLinks
          className="mt-8 border-t border-white/15 pt-6"
          linkClassName="text-sky-100 hover:text-white"
        />
      </div>
    </footer>
  );
}
