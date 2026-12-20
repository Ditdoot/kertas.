// Bentuk payload `letters.content` (jsonb) dan opsi-opsi desainnya.

export const FONTS = ["display", "body", "script", "mono"] as const;
export const COLORS = [
  "ink",
  "riso-pink",
  "riso-deep",
  "riso-red",
  "riso-leaf",
  "riso-clay",
] as const;
export const SIZES = ["sm", "md", "lg"] as const;
export const PAPERS = ["white", "cream", "pink", "sage", "butter"] as const;
export const DECORATIONS = ["none", "bloom", "sparkles", "tape", "halftone"] as const;

export type Font = (typeof FONTS)[number];
export type Color = (typeof COLORS)[number];
export type Size = (typeof SIZES)[number];
export type Paper = (typeof PAPERS)[number];
export type Decoration = (typeof DECORATIONS)[number];

export type LetterDesign = {
  version: 1;
  text: string;
  font: Font;
  color: Color;
  size: Size;
  paper: Paper;
  decoration: Decoration;
};

export const defaultDesign: LetterDesign = {
  version: 1,
  text: "",
  font: "script",
  color: "ink",
  size: "md",
  paper: "white",
  decoration: "sparkles",
};

function pick<T extends readonly string[]>(options: T, value: unknown, fallback: T[number]): T[number] {
  return typeof value === "string" && (options as readonly string[]).includes(value)
    ? (value as T[number])
    : fallback;
}

// Data jsonb dari DB tidak bisa dipercaya bentuknya: normalisasi sebelum dirender.
export function parseDesign(raw: unknown): LetterDesign {
  const data = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return {
    version: 1,
    text: typeof data.text === "string" ? data.text : "",
    font: pick(FONTS, data.font, defaultDesign.font),
    color: pick(COLORS, data.color, defaultDesign.color),
    size: pick(SIZES, data.size, defaultDesign.size),
    paper: pick(PAPERS, data.paper, defaultDesign.paper),
    decoration: pick(DECORATIONS, data.decoration, defaultDesign.decoration),
  };
}
