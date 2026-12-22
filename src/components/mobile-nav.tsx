"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SignOutButton } from "@/components/sign-out-button";
import { cn } from "@/lib/cn";
import type { Locale } from "@/i18n/config";

type NavItem = { href: string; label: string };

export function MobileNav({
  locale,
  loggedIn,
  isAdmin,
  profileHref,
  newPostHref,
  notificationsHref,
  unread,
  adminHref,
  settingsHref,
  signOutLabel,
  items,
  labels,
}: {
  locale: Locale;
  loggedIn: boolean;
  isAdmin: boolean;
  profileHref: string;
  newPostHref: string;
  notificationsHref: string;
  unread: number;
  adminHref: string;
  settingsHref: string;
  signOutLabel: string;
  items: NavItem[];
  labels: {
    profile: string;
    notifications: string;
    admin: string;
    settings: string;
    newPost: string;
    close: string;
    open: string;
  };
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label={labels.open}
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-muted transition hover:text-text"
      >
        <span aria-hidden="true" className="text-lg leading-none">
          ☰
        </span>
      </button>

      {open ? (
        <div className="fixed inset-0 z-50">
          <button
            type="button"
            aria-label={labels.close}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <nav
            className={cn("absolute top-0 h-full w-72 max-w-[85vw] bg-surface shadow-2xl", "start-0")}
            aria-label="Mobile navigation"
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-4">
              <span className="text-sm font-semibold">{locale.toUpperCase()}</span>
              <button
                type="button"
                aria-label={labels.close}
                onClick={() => setOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:text-text"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-col gap-1 p-3">
              {items.map((item) => {
                const active =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "rounded-xl px-3 py-2.5 text-sm font-medium transition hover:bg-surface-2",
                      active
                        ? "bg-surface-2 text-brand"
                        : "text-text",
                    )}
                    aria-current={active ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                );
              })}

              {loggedIn ? (
                <>
                  <Link
                    href={newPostHref}
                    className="mt-2 rounded-xl bg-brand px-3 py-2.5 text-center text-sm font-semibold text-white shadow-md shadow-brand/20"
                  >
                    {labels.newPost}
                  </Link>
                  <div className="my-2 border-t border-border" />
                  <Link
                    href={profileHref}
                    className="rounded-xl px-3 py-2.5 text-sm font-medium text-text transition hover:bg-surface-2"
                  >
                    {labels.profile}
                  </Link>
                  <Link
                    href={notificationsHref}
                    className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-text transition hover:bg-surface-2"
                  >
                    <span>{labels.notifications}</span>
                    {unread > 0 ? (
                      <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-[10px] font-bold text-white">
                        {unread > 99 ? "99+" : unread}
                      </span>
                    ) : null}
                  </Link>
                  {isAdmin ? (
                    <Link
                      href={adminHref}
                      className="rounded-xl px-3 py-2.5 text-sm font-medium text-brand transition hover:bg-surface-2"
                    >
                      {labels.admin}
                    </Link>
                  ) : null}
                  <Link
                    href={settingsHref}
                    className="rounded-xl px-3 py-2.5 text-sm font-medium text-text transition hover:bg-surface-2"
                  >
                    {labels.settings}
                  </Link>
                  <div className="mt-2 border-t border-border pt-2">
                    <SignOutButton label={signOutLabel} />
                  </div>
                </>
              ) : null}
            </div>
          </nav>
        </div>
      ) : null}
    </div>
  );
}