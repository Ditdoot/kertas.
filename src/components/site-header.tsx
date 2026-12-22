import Link from "next/link";
import { LocaleSwitch } from "@/lib/i18n/locale-switch";
import { signOut } from "@/lib/auth/actions";
import type { DictionaryKey } from "@/lib/i18n/dictionaries";

type Props = {
  t: (key: DictionaryKey) => string;
  // Halaman yang sedang dibuka: link-nya disembunyikan dari nav.
  active?: "explore" | "inbox" | "dashboard";
  showCreate?: boolean;
  showLogout?: boolean;
  widthClass?: string;
};

// Header yang sama di semua halaman, supaya nav konsisten. Dibuat sebagai
// server component: signOut adalah server action dan LocaleSwitch client.
export function SiteHeader({
  t,
  active,
  showCreate = true,
  showLogout = false,
  widthClass = "max-w-5xl",
}: Props) {
  const link = "hover:text-ink";

  return (
    <header
      className={`mx-auto flex ${widthClass} flex-wrap items-center justify-between gap-x-4 gap-y-3 px-6 py-5`}
    >
      <Link href="/" className="font-display text-2xl tracking-tight">
        kertas<span className="text-riso-pink">.</span>
      </Link>
      <nav className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2 font-mono text-xs text-ink-soft sm:gap-x-5">
        {active !== "explore" && (
          <Link href="/explore" className={link}>
            {t("nav.explore")}
          </Link>
        )}
        {active !== "inbox" && (
          <Link href="/inbox" className={link}>
            {t("nav.inbox")}
          </Link>
        )}
        <LocaleSwitch className={link} />
        {showCreate && (
          <Link
            href="/create"
            className="rounded-full bg-ink px-3 py-1 text-paper transition hover:bg-ink-soft sm:px-4"
          >
            + {t("nav.create")}
          </Link>
        )}
        {active !== "dashboard" && (
          <Link
            href="/dashboard"
            className="rounded-full border border-ink px-3 py-1 text-ink transition hover:bg-ink hover:text-paper"
          >
            {t("nav.dashboard")}
          </Link>
        )}
        {showLogout && (
          <form action={signOut}>
            <button
              type="submit"
              className="rounded-full border border-ink px-3 py-1 text-ink transition hover:bg-ink hover:text-paper"
            >
              {t("nav.logout")}
            </button>
          </form>
        )}
      </nav>
    </header>
  );
}
