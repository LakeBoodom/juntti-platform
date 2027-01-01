// HUBIN KUVAKE (Heikki 1.1.2027): yksi kuvake jokaiselle peliperheelle. Perhekortti, hubibanneri ja Porukalle-nosto käyttävät samaa.
// Värit muuttujista: --tausta on pohjan väri (osien välit piirretään sillä), --korostus perheen korostus. Koristetta, nimi on aina vieressä.
import type { CSSProperties, ReactNode } from "react";
import type { PerheAvain, Peliperhe } from "@/lib/peliperheet";

const KUVAT: Record<PerheAvain, ReactNode> = {
  tietopelit: <><g transform="rotate(13 62 52)"><rect x="40" y="16" width="44" height="64" rx="8" fill="var(--korostus)" /><path d="M68 29.5l4 4 7.5-8" fill="none" stroke="var(--kuva)" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" /></g><g transform="rotate(-9 36 50)"><rect x="11" y="15" width="50" height="70" rx="9" fill="var(--kuva)" stroke="var(--tausta)" strokeWidth="5" /><path d="M26.5 41a9.8 9.8 0 1 1 14 8.800c-3.5 1.7-4.5 3.6-4.5 7.2" fill="none" stroke="var(--tumma)" strokeWidth="7" strokeLinecap="round" /><circle cx="36" cy="69.5" r="4.6" fill="var(--tumma)" /></g></>,
  alypelit: <><path d="M18 28H46V36.500a7 7 0 1 1 0 13V56H54.500a7 7 0 1 0 13 0H74V78a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6V34a6 6 0 0 1 6-6z" fill="var(--kuva)" /><path d="M12 56H24.500a5.5 5.5 0 1 1 10 0H46M46 56V64a5.5 5.5 0 1 1 0 10V84" fill="none" stroke="var(--tausta)" strokeWidth="3.6" /><g transform="translate(14 -13) rotate(12 62 40)"><path d="M46 28H70a6 6 0 0 1 6 6V56H67a7 7 0 1 1-13 0H46V49.500a7 7 0 1 1 0-13z" fill="var(--korostus)" /></g></>,
  karttapelit: <><path d="M8 32 34 22V78L8 88z" fill="var(--kuva)" /><path d="M34 22 62 32V88L34 78z" fill="var(--varjo)" /><path d="M62 32 88 22V78L62 88z" fill="var(--kuva)" /><path d="M17 75c8-3 9-13 18-13s12 8 21 4" fill="none" stroke="var(--tumma)" strokeWidth="4.5" strokeLinecap="round" strokeDasharray="1 9" /><path d="M62 5a20 20 0 0 1 20 20c0 13-13 22-20 37-7-15-20-24-20-37A20 20 0 0 1 62 5z" fill="var(--korostus)" stroke="var(--tausta)" strokeWidth="5" /><circle cx="62" cy="25" r="7.5" fill="var(--tumma)" /></>,
  "kuva-ja-aanivisat": <><rect x="6" y="16" width="70" height="58" rx="9" fill="var(--kuva)" /><circle cx="27" cy="34" r="7" fill="var(--korostus)" /><path d="M14 66 34 44 46 56 57 45 68 56V66z" fill="var(--tumma)" /><circle cx="68" cy="66" r="24" fill="var(--korostus)" stroke="var(--tausta)" strokeWidth="5" /><path d="M56 62v8M64 54v24M72 58v16M80 63v6" stroke="var(--tumma)" strokeWidth="4.6" strokeLinecap="round" /></>,
  porukalle: <><path d="M31 4H65a8 8 0 0 1 8 8V22a8 8 0 0 1-8 8H54l-6 7-6-7H31a8 8 0 0 1-8-8V12a8 8 0 0 1 8-8z" fill="var(--kuva)" /><path d="M43.2 13.800a4.9 4.9 0 1 1 7 4.400c-1.7.8-2.2 1.6-2.2 3" fill="none" stroke="var(--tumma)" strokeWidth="3.6" strokeLinecap="round" /><circle cx="48" cy="25.6" r="2.2" fill="var(--tumma)" /><circle cx="20" cy="49" r="10" fill="var(--kuva)" /><path d="M2 86c0-14 7-23 18-23s18 9 18 23z" fill="var(--kuva)" /><circle cx="76" cy="49" r="10" fill="var(--kuva)" /><path d="M58 86c0-14 7-23 18-23s18 9 18 23z" fill="var(--kuva)" /><path d="M24 92c0-19 9-29 24-29s24 10 24 29z" fill="var(--korostus)" stroke="var(--tausta)" strokeWidth="5" /><circle cx="48" cy="53" r="13" fill="var(--korostus)" stroke="var(--tausta)" strokeWidth="5" /></>,
};

/** Perheen värit muuttujina: tausta, teksti ja kuvakkeen osat. */
export const perheenVarit = (p: Peliperhe) => ({ "--tausta": p.vari, "--hubi-teksti": p.teksti, "--korostus": p.korostus, "--kuva": "#f4efe1", "--tumma": "#131109", "--varjo": "#c9d3d6" }) as CSSProperties;

export default function Hubikuvake({ perhe, luokka }: { perhe: PerheAvain; luokka?: string }) {
  return <svg className={luokka} viewBox="0 0 96 96" aria-hidden="true">{KUVAT[perhe]}</svg>;
}
