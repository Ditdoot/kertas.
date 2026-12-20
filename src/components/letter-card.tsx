import type { Color, LetterDesign, Paper, Size } from "@/lib/letters/design";
import { AsciiBloom, Sparkle } from "@/components/ornaments";

// Tailwind butuh nama class lengkap secara literal, jadi dipetakan di sini
// alih-alih menyusun string `bg-paper-${paper}`.
const paperClass: Record<Paper, string> = {
  white: "bg-paper-white",
  cream: "bg-paper-cream",
  pink: "bg-paper-pink",
  sage: "bg-paper-sage",
  butter: "bg-paper-butter",
};

const colorClass: Record<Color, string> = {
  ink: "text-ink",
  "riso-pink": "text-riso-pink",
  "riso-deep": "text-riso-deep",
  "riso-red": "text-riso-red",
  "riso-leaf": "text-riso-leaf",
  "riso-clay": "text-riso-clay",
};

const fontClass = {
  display: "font-display",
  body: "font-body",
  script: "font-script",
  mono: "font-mono",
} as const;

const sizeClass: Record<Size, string> = {
  sm: "text-lg leading-snug",
  md: "text-2xl leading-snug",
  lg: "text-4xl leading-tight",
};

// Halaman baca lebih lebar, jadi ukuran teks ikut dibesarkan satu tingkat.
const readSizeClass: Record<Size, string> = {
  sm: "text-xl leading-relaxed md:text-2xl",
  md: "text-3xl leading-snug md:text-4xl",
  lg: "text-4xl leading-tight md:text-6xl",
};

type Props = {
  design: LetterDesign;
  title?: string | null;
  className?: string;
  // Halaman baca memakai ukuran yang lebih besar; editor memakai default.
  scale?: "default" | "read";
};

export function LetterCard({ design, title, className, scale = "default" }: Props) {
  const empty = design.text.trim().length === 0;
  const read = scale === "read";

  return (
    <article
      className={`relative overflow-hidden rounded-card border border-[#E0CDB4] shadow-[0_1px_0_rgba(43,34,25,0.06)] ${read ? "px-8 py-10 md:px-14 md:py-16" : "px-7 py-8"} ${paperClass[design.paper]} ${className ?? ""}`}
    >
      {design.decoration === "halftone" && (
        <div
          aria-hidden="true"
          className="halftone-pink pointer-events-none absolute -bottom-4 -right-4 h-24 w-32 opacity-40"
        />
      )}
      {design.decoration === "tape" && (
        <div aria-hidden="true" className="mx-auto mb-5 h-3 w-12 -rotate-3 bg-[#F0D9A8]" />
      )}
      {design.decoration === "bloom" && (
        <AsciiBloom className="absolute right-4 top-4 text-riso-leaf" />
      )}
      {design.decoration === "sparkles" && (
        <>
          <Sparkle className="absolute right-5 top-4 text-lg text-riso-clay" />
          <Sparkle className="absolute bottom-4 left-4 text-sm text-riso-pink" />
        </>
      )}

      {title && (
        <h2 className={`mb-3 font-display leading-tight text-ink ${read ? "text-2xl" : "text-lg"}`}>
          {title}
        </h2>
      )}

      <p
        className={`whitespace-pre-wrap break-words ${fontClass[design.font]} ${colorClass[design.color]} ${read ? readSizeClass[design.size] : sizeClass[design.size]}`}
      >
        {empty ? (
          <span className="text-ink-faint">…</span>
        ) : (
          design.text
        )}
      </p>
    </article>
  );
}
