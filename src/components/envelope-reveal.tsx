"use client";

import { useEffect, useState, type ReactNode } from "react";

type Phase = "sealed" | "opening" | "open";

type Props = {
  openLabel: string;
  children: ReactNode;
};

// Amplop yang menutupi surat sampai dibuka. Kartu tetap dirender di belakangnya
// (opacity 0) supaya tinggi halaman tidak melompat saat amplop dilepas.
export function EnvelopeReveal({ openLabel, children }: Props) {
  const [phase, setPhase] = useState<Phase>("sealed");

  function open() {
    if (phase !== "sealed") return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPhase(reduce ? "open" : "opening");
  }

  // Surat: 0.35s delay + 1.2s animasi; amplop sudah memudar di ~1.4s.
  useEffect(() => {
    if (phase !== "opening") return;
    const id = setTimeout(() => setPhase("open"), 1600);
    return () => clearTimeout(id);
  }, [phase]);

  return (
    <div className="relative">
      {/* Kartu di atas amplop, tapi tumbuh dari mulut amplop: terlihat keluar dari dalamnya. */}
      <div
        inert={phase !== "open"}
        aria-hidden={phase !== "open"}
        className={`relative z-20 ${
          phase === "sealed"
            ? "pointer-events-none select-none opacity-0"
            : phase === "opening"
              ? "letter-opening"
              : ""
        }`}
      >
        {children}
      </div>

      {phase !== "open" && (
        <div
          className={`absolute inset-x-0 top-6 z-10 flex flex-col items-center gap-8 sm:top-10 ${
            phase === "opening" ? "envelope-opening" : ""
          }`}
        >
          <div className="relative h-48 w-80 [perspective:1000px] sm:h-56 sm:w-96">
            {/* bayangan lembut di bawah amplop */}
            <div
              aria-hidden="true"
              className="absolute -inset-x-4 bottom-[-10px] h-6 rounded-[50%] bg-ink/10 blur-lg"
            />

            <div
              aria-hidden="true"
              className={`relative h-full w-full drop-shadow-sm ${
                phase === "sealed" ? "envelope-idle" : ""
              }`}
            >
              {/* badan amplop + tekstur kertas */}
              <div className="paper-grain absolute inset-0 rounded-[6px] border border-[#E3CEB3] bg-paper-cream" />

              {/* lining dalam, kelihatan saat flap terbuka */}
              <div className="absolute inset-x-3 top-3 h-[62%] rounded-sm border border-paper-pink/70 bg-paper-pink/80" />
              <div className="halftone-pink absolute inset-x-5 top-6 h-[42%] rounded-sm opacity-30" />

              {/* lipatan bawah & samping */}
              <div className="absolute inset-0 rounded-[6px] bg-[#F7ECDA] [clip-path:polygon(0_100%,100%_100%,50%_38%)]" />
              <div className="absolute inset-0 rounded-[6px] bg-[#F2E3CC] [clip-path:polygon(0_0,50%_50%,0_100%)]" />
              <div className="absolute inset-0 rounded-[6px] bg-[#F2E3CC] [clip-path:polygon(100%_0,50%_50%,100%_100%)]" />

              {/* flap atas */}
              <div className="envelope-flap absolute inset-x-0 top-0 z-10 h-1/2 origin-top rounded-t-[6px] border-b border-[#E3CEB3] bg-[#EFD9C2] [clip-path:polygon(0_0,100%_0,50%_100%)]" />

              {/* washi tape kecil di sudut */}
              <div className="tape absolute -right-4 -top-2 z-20 h-5 w-14 opacity-80" />

              {/* segel lilin */}
              <div className="envelope-seal absolute left-1/2 top-1/2 z-20 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-riso-red font-script text-xl leading-none text-paper shadow-[inset_0_0_0_3px_rgba(0,0,0,0.08),0_2px_4px_rgba(43,34,25,0.2)]">
                k
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={open}
            className="rounded-full bg-ink px-5 py-2.5 font-mono text-xs text-paper transition hover:bg-ink-soft hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riso-red"
          >
            {openLabel}
          </button>
        </div>
      )}
    </div>
  );
}
