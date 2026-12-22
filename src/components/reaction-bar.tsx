"use client";

import { useState } from "react";
import type { Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";

const KINDS = ["like", "insightful", "support", "curious"] as const;
type Kind = (typeof KINDS)[number];

const GLYPHS: Record<Kind, string> = {
  like: "♥",
  insightful: "◆",
  support: "✚",
  curious: "✦",
};

const ACTIVE_STYLES: Record<Kind, string> = {
  like: "border-rose-500/50 bg-rose-500/10 text-rose-600 dark:text-rose-300",
  insightful: "border-violet-500/50 bg-violet-500/10 text-violet-700 dark:text-violet-300",
  support: "border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  curious: "border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-300",
};

export function ReactionBar({
  target,
  id,
  initialCount,
  initialKind,
  dict,
  locale,
  signedIn,
  compact = false,
}: {
  target: "post" | "comment";
  id: string;
  initialCount: number;
  initialKind: string | null;
  dict: Dictionary;
  locale: Locale;
  signedIn: boolean;
  compact?: boolean;
}) {
  const [kind, setKind] = useState<Kind | null>(
    KINDS.includes(initialKind as Kind) ? (initialKind as Kind) : null,
  );
  const [count, setCount] = useState(initialCount);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function react(next: Kind) {
    if (!signedIn) {
      window.location.assign(`/${locale}/login`);
      return;
    }
    if (pending) return;

    setPending(true);
    setFailed(false);
    try {
      const path =
        target === "post"
          ? `/api/posts/${id}/reactions`
          : `/api/comments/${id}/reactions`;
      const response = await fetch(path, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind: next }),
      });
      if (!response.ok) {
        setFailed(true);
        return;
      }
      const data = (await response.json()) as { active: boolean; count: number };
      setCount(data.count);
      setKind(data.active ? next : null);
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {KINDS.map((option) => {
        const active = kind === option;
        return (
          <button
            key={option}
            type="button"
            onClick={() => react(option)}
            disabled={pending}
            aria-pressed={active}
            title={dict.reactions[option]}
            className={
              active
                ? `inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${ACTIVE_STYLES[option]}`
                : "inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1 text-xs text-muted transition hover:text-text disabled:opacity-60"
            }
          >
            <span aria-hidden="true">{GLYPHS[option]}</span>
            {compact ? null : <span>{dict.reactions[option]}</span>}
          </button>
        );
      })}
      <span className="ms-1 inline-flex items-center rounded-full bg-surface-2 px-2 py-1 text-xs font-medium text-muted">
        {count}
      </span>
      {failed ? (
        <span className="text-xs text-rose-500">{dict.errors.actionFailed}</span>
      ) : null}
    </div>
  );
}