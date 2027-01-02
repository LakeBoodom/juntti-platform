// JÄRJESTÄ — pakan paras rivi tämän selaimen muistissa (Heikki 2.1.2027, hubin oma tulos). Ei kantaan.
const AVAIN = "tn_jarjesta_parhaat";
type Parhaat = Record<string, [oikein: number, yhteensa: number]>;

const lue = (): Parhaat => {
  try { return (JSON.parse(localStorage.getItem(AVAIN) ?? "{}") as Parhaat | null) ?? {}; } catch { return {}; }
};

/** "3/4" tai null. */
export const lueRiviennatys = (slug: string): string | null => { const t = lue()[slug]; return Array.isArray(t) ? `${t[0]}/${t[1]}` : null; };

export function kirjaaRiviennatys(slug: string, oikein: number, yhteensa: number) {
  const l = lue(), ed = l[slug];
  if (Array.isArray(ed) && ed[0] / ed[1] >= oikein / yhteensa) return;
  try { localStorage.setItem(AVAIN, JSON.stringify({ ...l, [slug]: [oikein, yhteensa] })); } catch { /* estetty muisti */ }
}
