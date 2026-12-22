"use client";

import { useParams } from "next/navigation";
import { getDictionary } from "@/i18n";
import { isLocale } from "@/i18n/config";

export default function Loading() {
  const params = useParams();
  const raw = typeof params?.locale === "string" ? params.locale : "en";
  const locale = isLocale(raw) ? raw : "en";
  const dict = getDictionary(locale);

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10" aria-busy="true">
      <p className="sr-only">{dict.common.loading}</p>
      <div className="space-y-4">
        <div className="wf-skeleton h-8 w-48 rounded-lg" />
        <div className="wf-skeleton h-4 w-full max-w-md rounded" />
        <div className="wf-skeleton h-4 w-full max-w-sm rounded" />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="wf-card p-6">
              <div className="wf-skeleton h-5 w-24 rounded" />
              <div className="mt-4 wf-skeleton h-4 w-full rounded" />
              <div className="mt-2 wf-skeleton h-4 w-5/6 rounded" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
