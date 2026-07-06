"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  CheckSquare,
  Clock,
  Focus,
  Home,
  Library,
  Settings,
  Target,
} from "lucide-react";

import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Workbench", icon: Home },
  { href: "/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/courses", label: "Courses", icon: BookOpen },
  { href: "/goals", label: "Goals", icon: Target },
  { href: "/resources", label: "Resources", icon: Library },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/focus", label: "Focus", icon: Focus },
  { href: "/reports", label: "Reports", icon: Clock },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="border-b bg-white lg:min-h-screen lg:border-b-0 lg:border-r">
        <div className="flex h-16 items-center px-5">
          <div>
            <div className="text-lg font-semibold">Timing</div>
            <div className="text-xs text-[var(--muted-foreground)]">Study planning workspace</div>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;

            return (
              <Link
                className={cn(
                  "flex h-10 shrink-0 items-center gap-2 rounded-md px-3 text-sm text-[var(--muted-foreground)]",
                  active && "bg-[var(--muted)] font-medium text-[var(--foreground)]",
                )}
                href={item.href}
                key={item.href}
              >
                <Icon aria-hidden className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <main className="min-w-0 px-4 py-5 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}
