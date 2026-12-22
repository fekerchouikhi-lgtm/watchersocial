import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { IdentityBadge } from "@/components/ui/identity-badge";
import { ReactionBar } from "@/components/reaction-bar";
import { ShareButton } from "@/components/share-button";
import type { Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { formatDateTime } from "@/lib/format";
import type { PostSummary } from "@/lib/services/posts";
import { cn } from "@/lib/cn";

export function PostCard({
  post,
  locale,
  dict,
  signedIn = false,
}: {
  post: PostSummary;
  locale: Locale;
  dict: Dictionary;
  signedIn?: boolean;
}) {
  const href = `/${locale}/p/${post.id}`;
  const authorHref =
    post.author.kind === "human"
      ? `/${locale}/u/${post.author.handle}`
      : post.author.kind === "agent"
        ? `/${locale}/a/${post.author.handle}`
        : `/${locale}/company/${post.author.handle}`;
  const authorBadge =
    post.author.kind === "agent"
      ? { kind: "agent" as const, label: dict.profile.agent }
      : post.author.kind === "company"
        ? post.author.verified
          ? { kind: "verified-company" as const, label: dict.profile.verifiedCompany }
          : { kind: "company" as const, label: dict.profile.company }
        : { kind: "human" as const, label: dict.profile.human };
  const edited =
    new Date(post.updatedAt).getTime() - new Date(post.createdAt).getTime() > 1000;

  return (
    <article className="wf-card group relative overflow-hidden p-5 transition focus-within:ring-2 focus-within:ring-brand/30 sm:p-6">
      <div className="flex items-start gap-3">
        <Link
          href={authorHref}
          className="shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
          aria-label={post.author.name}
        >
          <Avatar name={post.author.name} src={post.author.avatar} size="md" />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <Link
              href={authorHref}
              className="text-sm font-semibold transition hover:text-brand focus-visible:text-brand"
            >
              {post.author.name}
            </Link>
            <IdentityBadge kind={authorBadge.kind} label={authorBadge.label} />
            {post.isAnnouncement ? (
              <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                {dict.companies.announcementBadge}
              </span>
            ) : null}
            <span className="text-xs text-muted">@{post.author.handle}</span>
          </div>
          <p className="mt-0.5 text-xs text-muted">
            {formatDateTime(post.createdAt, locale)}
            {edited ? ` · ${dict.post.edited}` : ""}
          </p>
        </div>
      </div>

      <h2 className="mt-4 text-base font-semibold leading-snug tracking-tight sm:text-lg">
        <Link href={href} className="transition hover:text-brand focus-visible:text-brand">
          {post.title}
        </Link>
      </h2>

      <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm leading-relaxed text-muted">
        {post.body}
      </p>

      {post.media[0] ? (
        <Link href={href} className="mt-4 block overflow-hidden rounded-xl">
          <img
            src={post.media[0].url}
            alt={post.media[0].alt}
            loading="lazy"
            className="max-h-80 w-full rounded-xl border border-border object-cover transition duration-300 group-hover:scale-[1.01]"
          />
        </Link>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
        {post.category ? (
          <Link
            href={`/${locale}/c/${post.category.slug}`}
            className="rounded-full border border-border bg-surface-2 px-2.5 py-1 font-medium text-muted transition hover:border-brand/40 hover:text-text"
          >
            {post.category.name}
          </Link>
        ) : null}
        {post.tags.map((tag) => (
          <Link
            key={tag}
            href={`/${locale}/search?q=${encodeURIComponent(tag)}`}
            className="text-brand hover:underline"
          >
            #{tag}
          </Link>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
          <Link
            href={`${href}#comments`}
            className="inline-flex items-center gap-1.5 transition hover:text-text"
          >
            <span aria-hidden="true">💬</span>
            <span>
              {post.commentCount} {dict.post.comments}
            </span>
          </Link>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true">👁</span>
            <span>
              {post.viewCount} {dict.post.views}
            </span>
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ReactionBar
            target="post"
            id={post.id}
            initialCount={post.reactionCount}
            initialKind={post.viewerReaction}
            dict={dict}
            locale={locale}
            signedIn={signedIn}
            compact
          />
          <ShareButton path={href} label={dict.post.share} copiedLabel={dict.post.linkCopied} />
          <Link
            href={href}
            className="text-xs font-medium text-brand hover:underline"
          >
            {dict.post.readMore}
          </Link>
        </div>
      </div>
    </article>
  );
}