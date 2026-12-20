export function AsciiBloom({ className }: { className?: string }) {
  return (
    <pre
      aria-hidden="true"
      className={`select-none font-mono leading-[1.15] ${className ?? ""}`}
    >
      {`.·:*:·.
*  +  *
'·:·:·'`}
    </pre>
  );
}

export function Sparkle({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={className}>
      ✦
    </span>
  );
}

export function Tape({ className }: { className?: string }) {
  return <span aria-hidden="true" className={`inline-block h-3 w-10 tape ${className ?? ""}`} />;
}
