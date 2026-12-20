"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { LetterCard } from "@/components/letter-card";
import {
  COLORS,
  DECORATIONS,
  FONTS,
  PAPERS,
  SIZES,
  defaultDesign,
  type Color,
  type Decoration,
  type Font,
  type LetterDesign,
  type Paper,
  type Size,
} from "@/lib/letters/design";
import {
  publishLetter,
  saveDraft,
  type PublishResult,
  type SaveDraftResult,
  type Visibility,
} from "@/lib/letters/actions";

type Labels = {
  title: string;
  titlePlaceholder: string;
  text: string;
  textPlaceholder: string;
  font: string;
  color: string;
  size: string;
  paper: string;
  decoration: string;
  save: string;
  saving: string;
  saved: string;
  emptyText: string;
  failed: string;
  unauthorized: string;
  back: string;
  preview: string;
  newCard: string;
  publish: string;
  publishing: string;
  visibility: string;
  visPrivate: string;
  visPublic: string;
  visDirect: string;
  recipient: string;
  recipientPlaceholder: string;
  recipientInvalid: string;
  viewLetter: string;
};

const swatchClass: Record<Color, string> = {
  ink: "bg-ink",
  "riso-pink": "bg-riso-pink",
  "riso-deep": "bg-riso-deep",
  "riso-red": "bg-riso-red",
  "riso-leaf": "bg-riso-leaf",
  "riso-clay": "bg-riso-clay",
};

const swatchPaper: Record<Paper, string> = {
  white: "bg-paper-white",
  cream: "bg-paper-cream",
  pink: "bg-paper-pink",
  sage: "bg-paper-sage",
  butter: "bg-paper-butter",
};

function OptionButton({
  active,
  onClick,
  children,
  ariaLabel,
  className,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      aria-pressed={active}
      className={`rounded-full border px-3 py-1 font-mono text-[11px] transition ${
        active
          ? "border-ink bg-ink text-paper"
          : "border-[#D9C4A8] text-ink-soft hover:border-ink hover:text-ink"
      } ${className ?? ""}`}
    >
      {children}
    </button>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-faint">
        {label}
      </div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

export function Editor({
  labels,
  initial,
}: {
  labels: Labels;
  initial?: {
    id: string;
    title: string;
    design: LetterDesign;
    slug?: string | null;
    visibility?: Visibility;
  };
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [design, setDesign] = useState<LetterDesign>(initial?.design ?? defaultDesign);
  const [letterId, setLetterId] = useState(initial?.id);
  const [slug, setSlug] = useState(initial?.slug ?? null);
  const [visibility, setVisibility] = useState<Visibility>(initial?.visibility ?? "private");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [result, setResult] = useState<SaveDraftResult | null>(null);
  const [publishResult, setPublishResult] = useState<PublishResult | null>(null);
  const [pending, startTransition] = useTransition();
  const [publishing, startPublishing] = useTransition();

  function patch<K extends keyof LetterDesign>(key: K, value: LetterDesign[K]) {
    setDesign((d) => ({ ...d, [key]: value }));
    setResult(null);
    setPublishResult(null);
  }

  function onSave() {
    startTransition(async () => {
      const res = await saveDraft({ id: letterId, title, content: design });
      setResult(res);
      if (res.ok) setLetterId(res.id);
    });
  }

  // Simpan dulu kalau belum pernah disimpan, lalu terbitkan.
  function onPublish() {
    startPublishing(async () => {
      let id = letterId;
      if (!id) {
        const saved = await saveDraft({ title, content: design });
        if (!saved.ok) {
          setPublishResult({ ok: false, error: saved.error });
          return;
        }
        id = saved.id;
        setLetterId(saved.id);
      }
      const res = await publishLetter({
        id,
        visibility,
        recipientEmail: visibility === "direct" ? recipientEmail : undefined,
      });
      setPublishResult(res);
      if (res.ok) setSlug(res.slug);
    });
  }

  const canSave = design.text.trim().length > 0 && !pending && !publishing;
  const canPublish =
    design.text.trim().length > 0 &&
    (visibility !== "direct" || recipientEmail.trim().length > 0) &&
    !pending &&
    !publishing;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
      {/* Panel kontrol */}
      <div className="space-y-6">
        <div>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={labels.titlePlaceholder}
            maxLength={120}
            className="w-full border-b border-[#D9C4A8] bg-transparent pb-2 font-display text-2xl text-ink placeholder:text-ink-faint/60 focus:border-ink focus:outline-none"
            aria-label={labels.title}
          />
        </div>

        <div>
          <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-faint">
            {labels.text}
          </div>
          <textarea
            value={design.text}
            onChange={(e) => patch("text", e.target.value)}
            placeholder={labels.textPlaceholder}
            rows={6}
            className="w-full resize-y rounded-card border border-[#D9C4A8] bg-paper-white px-4 py-3 font-body text-sm leading-relaxed text-ink placeholder:text-ink-faint/60 focus:border-ink focus:outline-none"
          />
        </div>

        <Field label={labels.font}>
          {FONTS.map((f) => (
            <OptionButton
              key={f}
              active={design.font === f}
              onClick={() => patch("font", f as Font)}
              className={f === "script" ? "font-script text-sm" : f === "mono" ? "font-mono" : f === "display" ? "font-display" : "font-body"}
            >
              {f}
            </OptionButton>
          ))}
        </Field>

        <Field label={labels.color}>
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => patch("color", c as Color)}
              aria-label={c}
              aria-pressed={design.color === c}
              className={`h-7 w-7 rounded-full ${swatchClass[c as Color]} ring-offset-2 ring-offset-paper transition ${
                design.color === c ? "ring-2 ring-ink" : "hover:ring-1 hover:ring-ink-faint"
              }`}
            />
          ))}
        </Field>

        <Field label={labels.size}>
          {SIZES.map((s) => (
            <OptionButton key={s} active={design.size === s} onClick={() => patch("size", s as Size)}>
              {s}
            </OptionButton>
          ))}
        </Field>

        <Field label={labels.paper}>
          {PAPERS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => patch("paper", p as Paper)}
              aria-label={p}
              aria-pressed={design.paper === p}
              className={`h-7 w-7 rounded-full border border-[#D9C4A8] ${swatchPaper[p as Paper]} ring-offset-2 ring-offset-paper transition ${
                design.paper === p ? "ring-2 ring-ink" : "hover:ring-1 hover:ring-ink-faint"
              }`}
            />
          ))}
        </Field>

        <Field label={labels.decoration}>
          {DECORATIONS.map((d) => (
            <OptionButton key={d} active={design.decoration === d} onClick={() => patch("decoration", d as Decoration)}>
              {d}
            </OptionButton>
          ))}
        </Field>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onSave}
            disabled={!canSave}
            className="rounded-full bg-ink px-5 py-2.5 text-sm text-paper transition hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-40"
          >
            {pending ? labels.saving : labels.save}
          </button>
          {letterId && result?.ok && (
            <Link
              href="/dashboard"
              className="text-sm text-riso-red underline decoration-riso-red/40 underline-offset-4 hover:decoration-riso-red"
            >
              {labels.back}
            </Link>
          )}
        </div>

        {result && !result.ok && (
          <p className="rounded-md bg-[#F6E3E7] px-3 py-2 text-xs text-riso-deep">
            {result.error === "unauthorized"
              ? labels.unauthorized
              : result.error === "invalid"
                ? labels.emptyText
                : labels.failed}
          </p>
        )}
        {result?.ok && (
          <p className="font-mono text-[11px] text-riso-leaf">{labels.saved}</p>
        )}

        {/* Kirim */}
        <div className="space-y-4 border-t border-dashed border-[#D9C4A8] pt-6">
          <Field label={labels.visibility}>
            {(
              [
                ["private", labels.visPrivate],
                ["public", labels.visPublic],
                ["direct", labels.visDirect],
              ] as const
            ).map(([value, label]) => (
              <OptionButton
                key={value}
                active={visibility === value}
                onClick={() => {
                  setVisibility(value);
                  setPublishResult(null);
                }}
              >
                {label}
              </OptionButton>
            ))}
          </Field>

          {visibility === "direct" && (
            <div>
              <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-faint">
                {labels.recipient}
              </div>
              <input
                type="email"
                value={recipientEmail}
                onChange={(e) => {
                  setRecipientEmail(e.target.value);
                  setPublishResult(null);
                }}
                placeholder={labels.recipientPlaceholder}
                className="w-full rounded-card border border-[#D9C4A8] bg-paper-white px-4 py-2.5 font-body text-sm text-ink placeholder:text-ink-faint/60 focus:border-ink focus:outline-none"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onPublish}
              disabled={!canPublish}
              className="rounded-full border border-ink px-5 py-2.5 text-sm text-ink transition hover:bg-ink hover:text-paper disabled:cursor-not-allowed disabled:opacity-40"
            >
              {publishing ? labels.publishing : labels.publish}
            </button>
            {slug && (
              <Link
                href={`/letter/${slug}`}
                className="text-sm text-riso-red underline decoration-riso-red/40 underline-offset-4 hover:decoration-riso-red"
              >
                {labels.viewLetter}
              </Link>
            )}
          </div>

          {publishResult && !publishResult.ok && (
            <p className="rounded-md bg-[#F6E3E7] px-3 py-2 text-xs text-riso-deep">
              {publishResult.error === "unauthorized"
                ? labels.unauthorized
                : publishResult.error === "invalid"
                  ? visibility === "direct"
                    ? labels.recipientInvalid
                    : labels.emptyText
                  : labels.failed}
            </p>
          )}
        </div>
      </div>

      {/* Pratinjau */}
      <div className="lg:sticky lg:top-8 lg:self-start">
        <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-faint">
          {labels.preview}
        </div>
        <LetterCard design={design} title={title || null} className="min-h-64" />
      </div>
    </div>
  );
}
