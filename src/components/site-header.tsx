import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

const LINKS = [
  { id: "tournaments", href: "/", label: "Tournaments", short: "Tournaments" },
  { id: "calculator", href: "/calculator", label: "Bracket calculator", short: "Calculator" },
] as const;

export function SiteHeader({ current = "tournaments" }: { current?: (typeof LINKS)[number]["id"] }) {
  return (
    <header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
      <Link href="/" className="rounded-sm font-heading text-lg font-semibold tracking-tight focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
        Gamer<span className="text-primary">Arena</span>
      </Link>
      <nav aria-label="Main" className="flex items-center gap-1 text-sm sm:gap-4">
        {LINKS.map((link) => (
          <Link
            key={link.id}
            href={link.href}
            aria-current={current === link.id ? "page" : undefined}
            className={cn(
              "rounded-sm px-1 py-1 whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
              current === link.id && "font-medium text-foreground",
            )}
          >
            <span className="sm:hidden">{link.short}</span>
            <span className="hidden sm:inline">{link.label}</span>
          </Link>
        ))}
        <ThemeToggle />
      </nav>
    </header>
  );
}
