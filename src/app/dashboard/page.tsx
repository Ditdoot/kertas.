import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/lib/auth/actions";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/dashboard");

  const locale = await getLocale();
  const t = getDictionary(locale);

  return (
    <main className="paper-grain min-h-screen">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
        <Link href="/" className="font-display text-2xl tracking-tight">
          kertas<span className="text-riso-pink">.</span>
        </Link>
        <form action={signOut}>
          <button
            type="submit"
            className="rounded-full border border-ink px-3 py-1 font-mono text-xs text-ink transition hover:bg-ink hover:text-paper"
          >
            {t("nav.logout")}
          </button>
        </form>
      </header>

      <section className="mx-auto max-w-5xl px-6 py-10">
        <h1 className="font-display text-3xl">
          {locale === "id" ? "Kartumu" : "Your cards"}
        </h1>
        <p className="mt-2 text-sm text-ink-soft">
          {user.email} ·{" "}
          {locale === "id"
            ? "Editor kartu menyusul di milestone berikutnya."
            : "The card editor comes in the next milestone."}
        </p>

        <div className="mt-8 rounded-panel border border-dashed border-[#D9C4A8] bg-paper-white/60 px-6 py-14 text-center">
          <div className="mb-2 font-script text-3xl text-riso-deep">
            {locale === "id" ? "belum ada surat" : "no letters yet"}
          </div>
          <p className="mx-auto mb-5 max-w-xs text-sm text-ink-soft">
            {locale === "id"
              ? "Kartu pertamamu menunggu untuk ditulis."
              : "Your first card is waiting to be written."}
          </p>
          <Link
            href="/create"
            className="rounded-full bg-ink px-5 py-2.5 text-sm text-paper transition hover:bg-ink-soft"
          >
            {t("nav.create")}
          </Link>
        </div>
      </section>
    </main>
  );
}
