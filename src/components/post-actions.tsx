"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";

export function PostActions({
  postId,
  locale,
  dict,
}: {
  postId: string;
  locale: Locale;
  dict: Dictionary;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function remove() {
    if (!window.confirm(dict.post.deleteConfirm)) return;

    setPending(true);
    setFailed(false);
    try {
      const response = await fetch(`/api/posts/${postId}`, {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: "{}",
      });
      if (!response.ok) {
        setFailed(true);
        return;
      }
      router.push(`/${locale}/feed`);
      router.refresh();
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <Link
        href={`/${locale}/p/${postId}/edit`}
        className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1.5 font-medium text-text transition hover:border-brand/40 hover:text-brand"
      >
        {dict.post.editTitle}
      </Link>
      <button
        type="button"
        onClick={remove}
        disabled={pending}
        className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1.5 font-medium text-rose-600 transition hover:border-rose-500/40 hover:bg-rose-500/5 disabled:opacity-60 dark:text-rose-300"
      >
        {pending ? dict.post.deleting : dict.post.deletePost}
      </button>
      {failed ? <span className="text-rose-500">{dict.errors.actionFailed}</span> : null}
    </div>
  );
}