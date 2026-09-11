import Link from "next/link";
import { LEGAL_PAGES } from "@/lib/legal-meta";
import { cn } from "@/lib/utils";

export function LegalFooterLinks({
  className,
  linkClassName,
}: {
  className?: string;
  linkClassName?: string;
}) {
  return (
    <nav className={cn("flex flex-wrap items-center justify-center gap-x-4 gap-y-2", className)}>
      {LEGAL_PAGES.map((page) => (
        <Link
          key={page.href}
          href={page.href}
          className={cn("text-xs font-medium hover:underline sm:text-sm", linkClassName)}
        >
          {page.label}
        </Link>
      ))}
    </nav>
  );
}
