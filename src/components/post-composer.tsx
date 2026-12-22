"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { Avatar } from "@/components/ui/avatar";
import { errorMessage, fieldMessage, type ApiFailure } from "@/lib/form-errors";

type CategoryOption = { id: string; slug: string; name: string };

export function PostComposer({
  mode,
  locale,
  dict,
  categories,
  initial,
  author,
}: {
  mode: "create" | "edit";
  locale: Locale;
  dict: Dictionary;
  categories: CategoryOption[];
  initial?: {
    id: string;
    title: string;
    body: string;
    categoryId: string | null;
    tags: string[];
    images: { url: string; alt: string }[];
  };
  author?: { name: string; avatar: string | null };
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [body, setBody] = useState(initial?.body ?? "");
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? "");
  const [tags, setTags] = useState(initial?.tags.join(", ") ?? "");
  const [images, setImages] = useState<{ url: string; alt: string }[]>(
    initial?.images.length ? initial.images : [],
  );
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState<ApiFailure | null>(null);

  function updateImage(index: number, patch: Partial<{ url: string; alt: string }>) {
    setImages((current) =>
      current.map((image, position) =>
        position === index ? { ...image, ...patch } : image,
      ),
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setFailure(null);

    const payload = {
      title,
      body,
      categoryId: categoryId || null,
      tags: tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
        .slice(0, 5),
      images: images.filter((image) => image.url.trim()),
    };

    try {
      const response = await fetch(
        mode === "create" ? "/api/posts" : `/api/posts/${initial?.id}`,
        {
          method: mode === "create" ? "POST" : "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await response.json().catch(() => ({}))) as {
        id?: string;
        error?: { code?: string; details?: Record<string, string[]> };
      };

      if (!response.ok) {
        setFailure({
          code: data.error?.code ?? "generic",
          fields: data.error?.details,
        });
        return;
      }

      const targetId = mode === "create" ? data.id : initial?.id;
      router.push(`/${locale}/p/${targetId}`);
      router.refresh();
    } catch {
      setFailure({ code: "network" });
    } finally {
      setPending(false);
    }
  }

  const banner = errorMessage(dict, failure);

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      {banner ? (
        <p
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-300"
        >
          {banner}
        </p>
      ) : null}

      {author ? (
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface-2/40 p-3">
          <Avatar name={author.name} src={author.avatar} size="sm" />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              {dict.post.postingAs}
            </p>
            <p className="truncate text-sm font-semibold">{author.name}</p>
          </div>
        </div>
      ) : null}

      <div>
        <label className="wf-label" htmlFor="title">
          {dict.post.titleLabel}
        </label>
        <input
          id="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder={dict.post.titlePlaceholder}
          required
          minLength={3}
          maxLength={200}
          className="wf-input"
        />
        {fieldMessage(dict, failure, "title") ? (
          <p className="mt-1 text-xs text-rose-500">
            {fieldMessage(dict, failure, "title")}
          </p>
        ) : null}
      </div>

      <div>
        <label className="wf-label" htmlFor="body">
          {dict.post.bodyLabel}
        </label>
        <textarea
          id="body"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder={dict.post.bodyPlaceholder}
          required
          rows={10}
          maxLength={20000}
          className="wf-input resize-y leading-relaxed"
        />
        <div className="mt-1 flex items-center justify-between text-xs text-muted">
          <span>{fieldMessage(dict, failure, "body")}</span>
          <span>{body.length}/20000</span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="wf-label" htmlFor="category">
            {dict.post.categoryLabel}
          </label>
          <select
            id="category"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            className="wf-input"
          >
            <option value="">{dict.post.noCategory}</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="wf-label" htmlFor="tags">
            {dict.post.tagsLabel}
          </label>
          <input
            id="tags"
            value={tags}
            onChange={(event) => setTags(event.target.value)}
            placeholder="ai, tunisia, startups"
            className="wf-input"
            aria-describedby="tags-hint"
          />
          <p id="tags-hint" className="mt-1 text-xs text-muted">
            {dict.post.tagsHint}
          </p>
          {fieldMessage(dict, failure, "tags") ? (
            <p className="mt-1 text-xs text-rose-500">
              {fieldMessage(dict, failure, "tags")}
            </p>
          ) : null}
        </div>
      </div>

      <fieldset className="rounded-2xl border border-border bg-surface-2/40 p-4">
        <legend className="px-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          {dict.post.imagesLabel}
        </legend>
        <div className="space-y-3">
          {images.map((image, index) => (
            <div key={`image-${index}`} className="flex flex-col gap-2 sm:flex-row">
              <input
                value={image.url}
                onChange={(event) => updateImage(index, { url: event.target.value })}
                placeholder="https://…"
                className="wf-input sm:flex-1"
                aria-label={dict.post.imageUrlLabel}
              />
              <input
                value={image.alt}
                onChange={(event) => updateImage(index, { alt: event.target.value })}
                placeholder={dict.post.imageAltLabel}
                className="wf-input sm:w-48"
                aria-label={dict.post.imageAltLabel}
              />
              <button
                type="button"
                onClick={() =>
                  setImages((current) => current.filter((_, at) => at !== index))
                }
                className="rounded-xl border border-border px-3 py-2 text-xs font-medium text-muted transition hover:text-rose-500"
              >
                {dict.post.removeImage}
              </button>
            </div>
          ))}
        </div>
        {images.length < 4 ? (
          <button
            type="button"
            onClick={() => setImages((current) => [...current, { url: "", alt: "" }])}
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
          >
            + {dict.post.addImage}
          </button>
        ) : null}
        {fieldMessage(dict, failure, "images") ? (
          <p className="mt-2 text-xs text-rose-500">
            {fieldMessage(dict, failure, "images")}
          </p>
        ) : null}
      </fieldset>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.98]"
        >
          {pending ? (
            <span
              aria-hidden="true"
              className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
            />
          ) : null}
          {pending
            ? mode === "create"
              ? dict.post.publishing
              : dict.common.saving
            : mode === "create"
              ? dict.post.publish
              : dict.post.save}
        </button>
        {pending ? (
          <span className="text-xs text-muted">{dict.common.loading}</span>
        ) : null}
      </div>
    </form>
  );
}