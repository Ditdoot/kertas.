import Link from "next/link";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { AsciiBloom, Sparkle } from "@/components/ornaments";

function StepCard({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <div className="rounded-card border border-[#E7D9C3] bg-paper-white/70 p-5">
      <div className="mb-2 font-mono text-[11px] text-riso-red">{n}</div>
      <div className="mb-1 font-display text-lg">{title}</div>
      <p className="text-sm leading-relaxed text-ink-soft">{body}</p>
    </div>
  );
}
import { LocaleSwitch } from "@/lib/i18n/locale-switch";
import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const locale = await getLocale();
  const t = getDictionary(locale);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <main className="paper-grain min-h-screen">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
        <Link href="/" className="font-display text-2xl tracking-tight">
          kertas<span className="text-riso-pink">.</span>
        </Link>
        <nav className="flex items-center gap-5 font-mono text-xs text-ink-soft">
          <Link href="/explore" className="hover:text-ink">
            {t("nav.explore")}
          </Link>
          <Link href="/inbox" className="hover:text-ink">
            {t("nav.inbox")}
          </Link>
          <LocaleSwitch className="hover:text-ink" />
          <Link
            href={user ? "/dashboard" : "/login"}
            className="rounded-full border border-ink px-3 py-1 text-ink transition hover:bg-ink hover:text-paper"
          >
            {user ? t("nav.dashboard") : t("nav.login")}
          </Link>
        </nav>
      </header>

      <section className="mx-auto grid max-w-5xl items-center gap-10 px-6 py-12 md:grid-cols-[1.05fr_.95fr] md:py-20">
        <div>
          <div className="mb-4 font-mono text-[11px] tracking-[0.18em] text-riso-red">
            {t("hero.eyebrow")}
          </div>
          <h1 className="max-w-md font-display text-4xl leading-[1.1] tracking-tight md:text-5xl">
            {t("hero.title")}
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-soft">
            {t("hero.body")}
          </p>
          <div className="mt-7 flex items-center gap-5">
            <Link
              href={user ? "/create" : "/login"}
              className="rounded-full bg-ink px-5 py-2.5 text-sm text-paper transition hover:bg-ink-soft"
            >
              {t("hero.cta")}
            </Link>
            <Link
              href="/explore"
              className="text-sm text-riso-red underline decoration-riso-red/40 underline-offset-4 hover:decoration-riso-red"
            >
              {t("hero.secondary")} →
            </Link>
          </div>
        </div>

        <div className="relative mx-auto h-64 w-72 md:h-72">
          <div
            className="absolute left-10 top-4 h-52 w-56 rotate-6 rounded-card border border-[#D9BFA2] bg-[#EFD9C2]"
            aria-hidden="true"
          />
          <div className="absolute left-3 top-8 w-60 -rotate-3 rounded-card border border-[#E0CDB4] bg-paper-white px-5 py-5">
            <div className="mx-auto mb-4 h-2.5 w-9 -rotate-6 bg-[#F0D9A8]" />
            <div className="font-script text-2xl leading-none text-riso-leaf">
              {t("card.sample.greeting")}
            </div>
            <div className="mt-2 font-body text-sm leading-relaxed text-[#4A3E30]">
              {t("card.sample.body")}
            </div>
            <div className="absolute bottom-3 right-4 font-mono text-[11px] text-riso-red">
              {t("card.sample.number")}
            </div>
          </div>
          <AsciiBloom className="absolute -right-1 bottom-3 -rotate-6 text-riso-pink" />
          <Sparkle className="absolute left-0 top-2 text-lg text-riso-clay" />
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-14">
        <div className="relative overflow-hidden rounded-panel border border-[#E0CDB4] bg-paper-white px-8 py-9">
          <div className="halftone-pink pointer-events-none absolute -bottom-4 -right-4 h-24 w-32 opacity-40" aria-hidden="true" />
          <div className="font-mono text-[11px] tracking-[0.18em] text-ink-faint">
            {t("card.note.eyebrow")}
          </div>
          <div className="mt-2 font-display text-3xl leading-tight">{t("card.note.title")}</div>
          <div className="-mt-1 ml-8 inline-block -rotate-3 font-script text-4xl text-riso-deep">
            {t("card.note.script")}
          </div>
          <p className="mt-4 max-w-xs whitespace-pre-line font-mono text-[11px] leading-relaxed text-ink-soft">
            {t("card.note.body")}
          </p>
          <AsciiBloom className="absolute right-5 top-5 text-riso-leaf" />
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-16">
        <h2 className="mb-6 font-display text-2xl">{t("how.title")}</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <StepCard n="01" title={t("how.1.title")} body={t("how.1.body")} />
          <StepCard n="02" title={t("how.2.title")} body={t("how.2.body")} />
          <StepCard n="03" title={t("how.3.title")} body={t("how.3.body")} />
        </div>
      </section>

      <footer className="border-t border-[#E7D9C3]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5 font-mono text-[11px] text-ink-faint">
          <span>kertas. © {new Date().getFullYear()}</span>
          <span>{t("footer.tagline")}</span>
        </div>
      </footer>
    </main>
  );
}
