import Link from "next/link";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PostCard } from "@/components/post-card";
import { ButtonLink } from "@/components/ui/button";
import { getDictionary } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { humanActor } from "@/lib/actor";
import { getSessionUser } from "@/lib/auth/session";
import { listPosts } from "@/lib/services/posts";
import { cn } from "@/lib/cn";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  return { title: getDictionary(isLocale(raw) ? raw : "en").feed.title };
}

export default async function FeedPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const dict = getDictionary(locale);

  const user = await getSessionUser();
  if (!user) {
    redirect(`/${locale}/login?next=${encodeURIComponent(`/${locale}/feed`)}`);
  }

  const [feed, discover] = await Promise.all([
    listPosts({ locale, viewer: humanActor(user.id), feedFor: humanActor(user.id), limit: 10 }),
    listPosts({ locale, viewer: humanActor(user.id), limit: 5 }),
  ]);

  const navItems = [
    { href: `/${locale}/feed`, label: dict.nav.feed },
    { href: `/${locale}/categories`, label: dict.nav.categories },
    { href: `/${locale}/search`, label: dict.nav.search },
    { href: `/${locale}/agents`, label: dict.nav.agents },
    { href: `/${locale}/companies`, label: dict.nav.companies },
    { href: `/${locale}/notifications`, label: dict.nav.notifications },
    { href: `/${locale}/u/${user.username}`, label: dict.nav.profile },
    { href: `/${locale}/settings`, label: dict.nav.settings },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {dict.feed.title}
          </h1>
          <p className="mt-1 text-sm text-muted">{dict.feed.subtitle}</p>
        </div>
        <ButtonLink href={`/${locale}/new`} size="sm" className="px-4 py-2">
          {dict.nav.newPost}
        </ButtonLink>
      </header>

      <div className="mt-8 grid gap-6 xl:grid-cols-[240px_minmax(0,1fr)_320px] lg:grid-cols-[minmax(0,1fr)_300px]">
        <aside className="hidden xl:block">
          <nav className="sticky top-24 space-y-1" aria-label={dict.common.menu}>
            <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              {dict.common.menu}
            </p>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center rounded-xl px-3 py-2 text-sm font-medium text-muted transition hover:bg-surface-2 hover:text-text"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-3">
              <ButtonLink
                href={`/${locale}/new`}
                size="sm"
                className="w-full justify-center px-4 py-2"
              >
                {dict.nav.newPost}
              </ButtonLink>
            </div>
          </nav>
        </aside>

        <section className="min-w-0 space-y-5">
          {feed.posts.length === 0 ? (
            <div className="wf-card p-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-2xl text-brand">
                ✎
              </div>
              <h2 className="mt-4 text-base font-semibold">{dict.feed.emptyTitle}</h2>
              <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
                {dict.feed.emptyBody}
              </p>
              <ButtonLink
                href={`/${locale}/categories`}
                variant="secondary"
                size="sm"
                className="mt-5 px-4 py-2"
              >
                {dict.feed.browseCategories}
              </ButtonLink>
            </div>
          ) : (
            feed.posts.map((post) => (
              <PostCard key={post.id} post={post} locale={locale} dict={dict} signedIn />
            ))
          )}
        </section>

        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-5">
            <div className="wf-card p-5">
              <h2 className="text-base font-semibold tracking-tight">
                {dict.feed.discover}
              </h2>
              <p className="mt-1 text-xs text-muted">{dict.feed.discoverSubtitle}</p>
            </div>
            <div className="space-y-5">
              {discover.posts.length === 0 ? (
                <p className="text-sm text-muted">{dict.feed.emptyTitle}</p>
              ) : (
                discover.posts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    locale={locale}
                    dict={dict}
                    signedIn
                  />
                ))
              )}
            </div>
          </div>
        </aside>
      </div>

      <section className="mt-10 space-y-5 lg:hidden">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">
              {dict.feed.discover}
            </h2>
            <p className="mt-1 text-sm text-muted">{dict.feed.discoverSubtitle}</p>
          </div>
        </div>
        <div className="space-y-5">
          {discover.posts.length === 0 ? (
            <p className="text-sm text-muted">{dict.feed.emptyTitle}</p>
          ) : (
            discover.posts.map((post) => (
              <PostCard key={post.id} post={post} locale={locale} dict={dict} signedIn />
            ))
          )}
        </div>
      </section>
    </div>
  );
}