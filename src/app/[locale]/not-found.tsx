"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { getDictionary } from "@/i18n";
import { isLocale } from "@/i18n/config";

export default function NotFound() {
  const params = useParams();
  const raw = typeof params?.locale === "string" ? params.locale : "en";
  const locale = isLocale(raw) ? raw : "en";
  const dict = getDictionary(locale);

  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col items-center justify-center px-5 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">
        404
      </p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
        {dict.errors.notFound}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        {dict.landing.subtitle}
      </p>
      <Link
        href={`/${locale}`}
        className="mt-8 inline-flex items-center justify-center rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-brand/25 transition hover:brightness-110"
      >
        {dict.common.backHome}
      </Link>
    </main>
  );
}
