import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";

export function MarketingHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white/90 backdrop-blur-md">
      <div className="marketing-section flex h-16 items-center justify-between">
        <Logo showTagline size="md" />
        <nav className="hidden items-center gap-8 text-sm font-medium text-muted-foreground md:flex">
          <a href="#features" className="transition-colors hover:text-primary">Features</a>
          <a href="#roles" className="transition-colors hover:text-primary">Portals</a>
          <a href="#trust" className="transition-colors hover:text-primary">Why EDVANTA</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/login">
            <Button variant="ghost" size="sm">Sign in</Button>
          </Link>
          <Link href="/login">
            <Button size="sm">Get started</Button>
          </Link>
        </div>
      </div>
    </header>
  );
}

export function MarketingFooter() {
  return (
    <footer className="border-t border-border bg-white">
      <div className="marketing-section flex flex-col gap-3 py-8 md:flex-row md:items-center md:justify-between">
        <Logo size="sm" />
        <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} EDVANTA · Institute Management Platform</p>
      </div>
    </footer>
  );
}
