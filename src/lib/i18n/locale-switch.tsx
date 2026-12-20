"use client";

import { useLocale } from "./locale-provider";
import { setLocale } from "./actions";

export function LocaleSwitch({ className }: { className?: string }) {
  const { locale, t } = useLocale();
  const next = locale === "id" ? "en" : "id";

  return (
    <button
      type="button"
      onClick={() => setLocale(next)}
      className={className}
      aria-label={t("locale.switch")}
    >
      {locale === "id" ? "ID" : "EN"}
      <span className="mx-1 text-ink-faint">/</span>
      <span className="text-ink-faint">{locale === "id" ? "EN" : "ID"}</span>
    </button>
  );
}
