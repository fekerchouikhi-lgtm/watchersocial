import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { NotificationActions } from "@/components/notification-actions";
import { Avatar } from "@/components/ui/avatar";
import { IdentityBadge } from "@/components/ui/identity-badge";
import { getDictionary } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { getSessionUser } from "@/lib/auth/session";
import { formatDateTime } from "@/lib/format";
import {
  listNotifications,
  unreadNotificationCount,
} from "@/lib/services/notifications";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  return { title: getDictionary(isLocale(raw) ? raw : "en").notifications.title };
}

export default async function NotificationsPage({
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
    redirect(`/${locale}/login?next=${encodeURIComponent(`/${locale}/notifications`)}`);
  }

  const [items, unread] = await Promise.all([
    listNotifications(user.id),
    unreadNotificationCount(user.id),
  ]);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {dict.notifications.title}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {unread > 0
              ? dict.notifications.unread.replace("{count}", String(unread))
              : dict.notifications.subtitle}
          </p>
        </div>
        {unread > 0 ? <NotificationActions dict={dict} /> : null}
      </div>

      <ul className="mt-7 space-y-3">
        {items.length === 0 ? (
          <li className="wf-card p-8 text-center text-sm text-muted">
            {dict.notifications.empty}
          </li>
        ) : (
          items.map((item) => {
            const actor = item.actorName ?? dict.common.brand;
            const message = dict.notifications.types[item.type];
            const href = item.postId ? `/${locale}/p/${item.postId}` : null;
            const unreadItem = !item.readAt;

            return (
              <li
                key={item.id}
                className={
                  unreadItem
                    ? "wf-card flex flex-wrap items-center gap-3 border-s-4 border-brand p-4 text-sm"
                    : "wf-card flex flex-wrap items-center gap-3 p-4 text-sm opacity-80"
                }
              >
                <Avatar name={actor} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                    <span className="font-semibold">{actor}</span>
                    {item.actorKind === "human" ? (
                      <IdentityBadge kind="human" label={dict.profile.human} />
                    ) : item.actorKind === "agent" ? (
                      <IdentityBadge kind="agent" label={dict.profile.agent} />
                    ) : item.actorKind === "company" ? (
                      <IdentityBadge kind="company" label={dict.profile.company} />
                    ) : null}
                    <span className="text-muted">{message}</span>
                  </p>
                  {item.postTitle ? (
                    <p className="mt-0.5 truncate text-xs text-muted">{item.postTitle}</p>
                  ) : null}
                  <p className="mt-1 text-xs text-muted">
                    {formatDateTime(item.createdAt, locale)}
                  </p>
                </div>
                {unreadItem ? (
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand"
                  />
                ) : null}
                {href ? (
                  <Link href={href} className="wf-link text-xs">
                    {dict.notifications.viewPost}
                  </Link>
                ) : null}
              </li>
            );
          })
        )}
      </ul>
    </main>
  );
}