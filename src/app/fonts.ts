import { Bodoni_Moda, Cormorant_Garamond, Inter_Tight } from "next/font/google";

/** Wordmark only (Latin glyphs). */
export const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-bodoni",
  display: "swap",
});

/** Editorial display face — includes Cyrillic for the Russian edition. */
export const cormorant = Cormorant_Garamond({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

/** Neutral grotesque for text & UI (Neue Montreal-like, with Cyrillic). */
export const interTight = Inter_Tight({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["300", "400", "500"],
  variable: "--font-inter-tight",
  display: "swap",
});

export const fontVariables = `${bodoni.variable} ${cormorant.variable} ${interTight.variable}`;
