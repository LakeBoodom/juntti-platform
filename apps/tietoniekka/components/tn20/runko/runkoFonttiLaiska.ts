// Sama fontti kuin runkoFontti.ts, mutta ilman esilatausta: visasivun reitti (GameClient) tarvitsee sitä vain kuvavisoissa ja
// megavisoissa. Tavallinen tietovisa ei käytä fonttia, joten esilataus vei turhaan 22 kt (Heikki 27.12.2026).
import localFont from "next/font/local";

export const runkoCondLaiska = localFont({
  src: [
    { path: "../../../../../node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-800-normal.woff2", weight: "800", style: "normal" },
  ],
  variable: "--rk-cond-font",
  display: "swap",
  preload: false,
  fallback: ["Arial Narrow", "sans-serif"],
});
