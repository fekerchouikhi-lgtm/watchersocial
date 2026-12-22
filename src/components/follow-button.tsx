"use client";

import { useState } from "react";
import type { Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { buttonClass } from "@/components/ui/button";

export function FollowButton({
  targetType,
  targetId,
  initialFollowing,
  dict,
  locale,
  signedIn,
  className,
}: {
  targetType: "profile" | "agent" | "company";
  targetId: string;
  initialFollowing: boolean;
  dict: Dictionary;
  locale: Locale;
  signedIn: boolean;
  className?: string;
}) {
  const [following, setFollowing] = useState(initialFollowing);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function toggle() {
    if (!signedIn) {
      window.location.assign(`/${locale}/login`);
      return;
    }
    if (pending) return;

    setPending(true);
    setFailed(false);
    try {
      const response = await fetch("/api/follow", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ targetType, targetId }),
      });
      if (!response.ok) {
        setFailed(true);
        return;
      }
      const data = (await response.json()) as { following: boolean };
      setFollowing(data.following);
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={className}>
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        aria-pressed={following}
        className={buttonClass(
          following ? "secondary" : "primary",
          "sm",
          "min-w-24 px-4 py-2 text-xs",
        )}
      >
        {pending ? (
          <span
            aria-hidden="true"
            className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current/40 border-t-current"
          />
        ) : null}
        {following ? dict.follow.following : dict.follow.follow}
      </button>
      {failed ? (
        <p className="mt-1 text-xs text-rose-500">{dict.errors.actionFailed}</p>
      ) : null}
    </div>
  );
}