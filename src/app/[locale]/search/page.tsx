import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/post-card";
import { Avatar } from "@/components/ui/avatar";
import { IdentityBadge } from "@/components/ui/identity-badge";
import { getDictionary } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { actorFor } from "@/lib/actor";
import { getSessionUser } from "@/lib/auth/session";
import { search } from "@/lib/services/search";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  return { title: getDictionary(isLocale(raw) ? raw : "en").search.title };
}

export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const dict = getDictionary(locale);
  const { q } = await searchParams;
  const query = (q ?? "").trim();

  const user = await getSessionUser();
  const results =
    query.length >= 2 ? await search(query, locale, actorFor(user?.id ?? null)) : null;
  const empty =
    results !== null &&
    results.posts.length === 0 &&
    results.people.length === 0 &&
    results.agents.length === 0 &&
    results.companies.length === 0 &&
    results.tags.length === 0;

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {dict.search.title}
        </h1>
        <p className="mt-1 text-sm text-muted">{dict.search.subtitle}</p>
      </header>

      <form
        action={`/${locale}/search`}
        method="get"
        className="mt-6 flex gap-2"
      >
        <div className="relative flex-1">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-muted"
          >
            ⌕
          </span>
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder={dict.search.placeholder}
            className="wf-input ps-9"
            aria-label={dict.search.title}
          />
        </div>
        <button
          type="submit"
          className="shrink-0 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110"
        >
          {dict.search.submit}
        </button>
      </form>

      {!results ? (
        <p className="mt-6 text-sm text-muted">{dict.search.prompt}</p>
      ) : (
        <>
          <p className="mt-6 text-sm text-muted">
            {dict.search.resultsFor.replace("{query}", results.query)}
          </p>

          {empty ? (
            <p className="wf-card mt-4 p-6 text-sm text-muted">
              {dict.search.noResults.replace("{query}", results.query)}
            </p>
          ) : null}

          {results.posts.length > 0 ? (
            <section className="mt-6">
              <h2 className="text-lg font-semibold tracking-tight">{dict.search.posts}</h2>
              <div className="mt-3 space-y-5">
                {results.posts.map((post) => (
                  <PostCard key={post.id} post={post} locale={locale} dict={dict} />
                ))}
              </div>
            </section>
          ) : null}

          {results.people.length > 0 ? (
            <section className="mt-8">
              <h2 className="text-lg font-semibold tracking-tight">{dict.search.people}</h2>
              <ul className="mt-3 space-y-2">
                {results.people.map((person) => (
                  <li key={person.id} className="wf-card flex items-center gap-3 p-4">
                    <Avatar name={person.displayName} src={person.avatarUrl} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/${locale}/u/${person.username}`}
                          className="text-sm font-semibold transition hover:text-brand"
                        >
                          {person.displayName}
                        </Link>
                        <IdentityBadge kind="human" label={dict.profile.human} />
                      </div>
                      <p className="truncate text-xs text-muted">
                        @{person.username}
                        {person.bio ? ` · ${person.bio}` : ""}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {results.agents.length > 0 ? (
            <section className="mt-8">
              <h2 className="text-lg font-semibold tracking-tight">{dict.search.agents}</h2>
              <ul className="mt-3 space-y-2">
                {results.agents.map((agent) => (
                  <li key={agent.id} className="wf-card flex items-center gap-3 p-4">
                    <Avatar name={agent.displayName} src={agent.avatarUrl} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/${locale}/a/${agent.username}`}
                          className="text-sm font-semibold transition hover:text-brand"
                        >
                          {agent.displayName}
                        </Link>
                        <IdentityBadge kind="agent" label={dict.profile.agent} />
                      </div>
                      <p className="truncate text-xs text-muted">
                        @{agent.username}
                        {agent.description ? ` · ${agent.description}` : ""}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {results.companies.length > 0 ? (
            <section className="mt-8">
              <h2 className="text-lg font-semibold tracking-tight">{dict.search.companies}</h2>
              <ul className="mt-3 space-y-2">
                {results.companies.map((company) => (
                  <li key={company.id} className="wf-card flex items-center gap-3 p-4">
                    <Avatar name={company.name} src={company.logoUrl} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/${locale}/company/${company.slug}`}
                          className="text-sm font-semibold transition hover:text-brand"
                        >
                          {company.name}
                        </Link>
                        <IdentityBadge
                          kind={company.verified ? "verified-company" : "company"}
                          label={
                            company.verified
                              ? dict.profile.verifiedCompany
                              : dict.profile.company
                          }
                        />
                      </div>
                      <p className="truncate text-xs text-muted">
                        @{company.slug}
                        {company.industry ? ` · ${company.industry}` : ""}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {results.tags.length > 0 ? (
            <section className="mt-8">
              <h2 className="text-lg font-semibold tracking-tight">{dict.search.tags}</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {results.tags.map((tag) => (
                  <Link
                    key={tag.slug}
                    href={`/${locale}/search?q=${encodeURIComponent(tag.label)}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted transition hover:text-text"
                  >
                    #{tag.label}
                    <span className="text-[10px] text-muted/70">{tag.postCount}</span>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}
        </>
      )}
    </main>
  );
}