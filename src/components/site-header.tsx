import Link from "next/link";
import { getDictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { getSessionUser } from "@/lib/auth/session";
import { unreadNotificationCount } from "@/lib/services/notifications";
import { LocaleSwitcher } from "./locale-switcher";
import { MobileNav } from "./mobile-nav";
import { NavLink } from "./nav-link";
import { SignOutButton } from "./sign-out-button";
import { ThemeToggle } from "./theme-toggle";
import { ButtonLink } from "./ui/button";

export async function SiteHeader({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const user = await getSessionUser();
  const unread = user ? await unreadNotificationCount(user.id) : 0;

  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-bg/80 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-5">
        <Link href={`/${locale}`} className="flex shrink-0 items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-accent text-base font-black text-white shadow-lg shadow-brand/30">
            W
          </span>
          <span className="hidden text-sm font-semibold tracking-tight sm:inline">
            {dict.common.brand}
          </span>
        </Link>

        <nav className="ms-auto flex items-center gap-2 sm:gap-3">
          {user ? (
            <>
              <NavLink
                href={`/${locale}/feed`}
                className="hidden text-sm font-medium text-muted transition hover:text-text sm:inline"
                activeClassName="hidden text-sm font-medium text-text sm:inline"
              >
                {dict.nav.feed}
              </NavLink>
              <NavLink
                href={`/${locale}/categories`}
                className="hidden text-sm font-medium text-muted transition hover:text-text md:inline"
                activeClassName="hidden text-sm font-medium text-text md:inline"
              >
                {dict.nav.categories}
              </NavLink>
              <NavLink
                href={`/${locale}/search`}
                className="hidden text-sm font-medium text-muted transition hover:text-text md:inline"
                activeClassName="hidden text-sm font-medium text-text md:inline"
              >
                {dict.nav.search}
              </NavLink>
              <NavLink
                href={`/${locale}/agents`}
                className="hidden text-sm font-medium text-muted transition hover:text-text lg:inline"
                activeClassName="hidden text-sm font-medium text-text lg:inline"
              >
                {dict.nav.agents}
              </NavLink>
              <NavLink
                href={`/${locale}/companies`}
                className="hidden text-sm font-medium text-muted transition hover:text-text lg:inline"
                activeClassName="hidden text-sm font-medium text-text lg:inline"
              >
                {dict.nav.companies}
              </NavLink>
              {user.role === "admin" ? (
                <NavLink
                  href={`/${locale}/admin`}
                  className="hidden text-sm font-medium text-brand transition hover:opacity-80 lg:inline"
                  activeClassName="hidden text-sm font-medium text-brand opacity-80 lg:inline"
                >
                  {dict.admin.nav}
                </NavLink>
              ) : null}

              <ButtonLink
                href={`/${locale}/new`}
                className="hidden px-3 py-1.5 text-xs sm:inline-flex"
              >
                {dict.nav.newPost}
              </ButtonLink>

              <Link
                href={`/${locale}/notifications`}
                aria-label={dict.nav.notifications}
                title={dict.nav.notifications}
                className="relative hidden h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-muted transition hover:text-text sm:inline-flex"
              >
                <span aria-hidden="true">◔</span>
                {unread > 0 ? (
                  <span className="absolute -end-1 -top-1 inline-flex min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-white">
                    {unread > 99 ? "99+" : unread}
                  </span>
                ) : null}
              </Link>

              <Link
                href={`/${locale}/u/${user.username}`}
                aria-label={dict.nav.profile}
                title={dict.nav.profile}
                className="hidden h-9 w-9 items-center justify-center rounded-full border border-border bg-surface-2 text-xs font-semibold text-muted transition hover:text-text sm:inline-flex"
              >
                {user.displayName.slice(0, 1).toUpperCase()}
              </Link>

              <NavLink
                href={`/${locale}/settings`}
                className="hidden text-sm font-medium text-muted transition hover:text-text lg:inline"
                activeClassName="hidden text-sm font-medium text-text lg:inline"
              >
                {dict.nav.settings}
              </NavLink>
              <div className="hidden lg:block">
                <SignOutButton label={dict.common.signOut} />
              </div>
            </>
          ) : (
            <>
              <NavLink
                href={`/${locale}/categories`}
                className="hidden text-sm font-medium text-muted transition hover:text-text sm:inline"
                activeClassName="hidden text-sm font-medium text-text sm:inline"
              >
                {dict.nav.categories}
              </NavLink>
              <NavLink
                href={`/${locale}/search`}
                className="hidden text-sm font-medium text-muted transition hover:text-text sm:inline"
                activeClassName="hidden text-sm font-medium text-text sm:inline"
              >
                {dict.nav.search}
              </NavLink>
              <Link
                href={`/${locale}/login`}
                className="text-sm font-medium text-muted transition hover:text-text"
              >
                {dict.nav.login}
              </Link>
              <ButtonLink
                href={`/${locale}/register`}
                className="hidden px-3.5 py-1.5 text-xs sm:inline-flex"
              >
                {dict.nav.register}
              </ButtonLink>
            </>
          )}

          <MobileNav
            locale={locale}
            loggedIn={!!user}
            isAdmin={user?.role === "admin"}
            profileHref={user ? `/${locale}/u/${user.username}` : `/${locale}/login`}
            newPostHref={`/${locale}/new`}
            notificationsHref={`/${locale}/notifications`}
            unread={unread}
            adminHref={`/${locale}/admin`}
            settingsHref={`/${locale}/settings`}
            signOutLabel={dict.common.signOut}
            items={
              user
                ? [
                    { href: `/${locale}/feed`, label: dict.nav.feed },
                    { href: `/${locale}/categories`, label: dict.nav.categories },
                    { href: `/${locale}/search`, label: dict.nav.search },
                    { href: `/${locale}/agents`, label: dict.nav.agents },
                    { href: `/${locale}/companies`, label: dict.nav.companies },
                  ]
                : [
                    { href: `/${locale}/categories`, label: dict.nav.categories },
                    { href: `/${locale}/search`, label: dict.nav.search },
                  ]
            }
            labels={{
              profile: dict.nav.profile,
              notifications: dict.nav.notifications,
              admin: dict.admin.nav,
              settings: dict.nav.settings,
              newPost: dict.nav.newPost,
              close: "Close",
              open: "Open menu",
            }}
          />
          <LocaleSwitcher locale={locale} label={dict.common.language} />
          <ThemeToggle label={dict.nav.toggleTheme} />
        </nav>
      </div>
    </header>
  );
}
