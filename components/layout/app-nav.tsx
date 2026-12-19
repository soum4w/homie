"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  BubbleChatIcon,
  Settings01Icon,
  Shield01Icon,
  UserGroupIcon,
  UserIcon,
  WavingHand01Icon,
} from "@hugeicons/core-free-icons";

interface AppNavProps {
  isAdmin: boolean;
  pendingSayHiCount: number;
  userName: string;
}

export function AppNav({ isAdmin, pendingSayHiCount, userName }: AppNavProps) {
  const pathname = usePathname();

  const navItems = [
    { href: "/people", label: "People", icon: UserGroupIcon },
    {
      href: "/say-hi",
      label: "Say Hi",
      icon: WavingHand01Icon,
      badge: pendingSayHiCount > 0 ? pendingSayHiCount : undefined,
    },
    { href: "/chats", label: "Chats", icon: BubbleChatIcon },
    { href: "/profile", label: "Profile", icon: UserIcon },
    { href: "/settings", label: "Settings", icon: Settings01Icon },
  ];

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-60 md:shrink-0 md:flex-col md:border-r md:bg-card">
        <div className="flex h-16 items-center gap-2 border-b px-6">
          <div>
            <Link href="/people" className="text-lg font-bold tracking-tight">
              Homie
            </Link>
            <p className="text-[11px] leading-none text-muted-foreground">
              Your crib. Your crew.
            </p>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-1 p-3">
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <span className="flex items-center gap-3">
                  <HugeiconsIcon icon={item.icon} strokeWidth={2} className="size-4.5" />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span
                    className={cn(
                      "inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold",
                      active
                        ? "bg-primary-foreground text-primary"
                        : "bg-primary text-primary-foreground"
                    )}
                  >
                    {item.badge > 99 ? "99+" : item.badge}
                  </span>
                )}
              </Link>
            );
          })}

          {isAdmin && (
            <div className="mt-4 border-t pt-4">
              <Link
                href="/admin"
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive("/admin")
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <HugeiconsIcon icon={Shield01Icon} strokeWidth={2} className="size-4.5" />
                Admin
              </Link>
            </div>
          )}
        </nav>

        <div className="border-t px-5 py-4">
          <p className="truncate text-xs font-medium">{userName}</p>
          <p className="text-[11px] text-muted-foreground">
            {isAdmin ? "Administrator" : "Member"}
          </p>
        </div>
      </aside>

      {/* Mobile Top Bar (Admin shortcut if admin) */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-card/95 px-4 backdrop-blur md:hidden">
        <Link href="/people" className="text-base font-bold tracking-tight">
          Homie
        </Link>
        {isAdmin && (
          <Link
            href="/admin"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium",
              isActive("/admin")
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-foreground"
            )}
          >
            <HugeiconsIcon icon={Shield01Icon} strokeWidth={2} className="size-3.5" />
            Admin
          </Link>
        )}
      </header>

      {/* Mobile Bottom Tab Bar */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-card/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        {navItems.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-medium transition-colors",
                active ? "text-primary" : "text-muted-foreground"
              )}
            >
              <span className="relative">
                <HugeiconsIcon icon={item.icon} strokeWidth={2} className="size-5" />
                {item.badge !== undefined && (
                  <span className="absolute -right-2 -top-1.5 inline-flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground">
                    {item.badge > 9 ? "9+" : item.badge}
                  </span>
                )}
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
