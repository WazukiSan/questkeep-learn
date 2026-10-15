"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Sidebar items from the reference. Only built pages are links; the rest say "Soon".
const ICON: Record<string, React.ReactNode> = {
  Home: <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />,
  Learn: <path d="M3 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H3zM21 5h-7a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h7z" />,
  Quests: <><circle cx="12" cy="12" r="8" /><path d="M12 4v3M12 17v3M4 12h3M17 12h3M14.5 9.5l-1.5 3.5-3.5 1.5 1.5-3.5z" /></>,
  Library: <path d="M4 4h4v16H4zM10 4h4v16h-4zM16 5l3.5-1 2.5 15.5-3.5 1z" />,
  Journal: <path d="M6 3h12v18H6zM9 7h6M9 11h6M9 15h4M4 6h2M4 10h2M4 14h2M4 18h2" />,
  Friends: <><circle cx="9" cy="8" r="3.2" /><circle cx="16.5" cy="9" r="2.6" /><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M14.5 14.3c3.6-.6 6.5 1.8 6.5 5.7" /></>,
  Settings: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" /></>,
};

const ITEMS: { label: string; href?: string; match?: (p: string) => boolean }[] = [
  { label: "Home", href: "/", match: (p) => p === "/" },
  { label: "Learn", href: "/#paths", match: (p) => p !== "/" },
  { label: "Quests" },
  { label: "Library" },
  { label: "Journal" },
  { label: "Friends" },
  { label: "Settings" },
];

export function LearnNav() {
  const path = usePathname();
  return (
    <nav aria-label="Learn" className="learn-nav">
      {ITEMS.map((it) => {
        const icon = <svg viewBox="0 0 24 24" aria-hidden>{ICON[it.label]}</svg>;
        if (!it.href) {
          return (
            <span key={it.label} className="learn-nav-item" aria-disabled="true">
              {icon}{it.label}<small>Soon</small>
            </span>
          );
        }
        return (
          <Link key={it.label} href={it.href} className="learn-nav-item" aria-current={it.match?.(path) ? "page" : undefined}>
            {icon}{it.label}
          </Link>
        );
      })}
    </nav>
  );
}
