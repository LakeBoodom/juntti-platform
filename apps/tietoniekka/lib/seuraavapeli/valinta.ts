// SEURAAVA PELI — valinta selaimessa (brief 4.2): ryhmän ensimmäinen pelaamaton, sitten seuraava ryhmä. Jos kaikki on pelattu, avataan
// se, jonka pelaamisesta on pisin aika. Ei koskaan tyhjä, kun ehdokkaita on. Puhdas moduuli.
import type { JatkoHistoria } from "@/lib/suositukset/jatkoValinta";
import { AIHENAPPEJA, type Ehdokas, type Ryhma, type SeuraavaData } from "./tyypit";

export type Avoin = { ryhma: Ryhma; /** Aihenapit, avoin ensimmäisenä. */ napit: Ehdokas[] };

export function valitseSeuraava(d: SeuraavaData, h: Pick<JatkoHistoria, "pelit" | "visat" | "tanaan" | "kartta" | "aly">, yleisvisaPelattu: boolean): Avoin | null {
  /* Päivän Kumpi? merkitsee Yleisvisan pelatuksi, mutta Yleisvisan oma peli on silti pelaamatta. */
  const pelattu = (e: Ehdokas) => {
    if (e.avain === "kumpi:yleisvisa" && d.peli === "muu:paivan-kumpi") return yleisvisaPelattu;
    const [laji, avain] = [e.avain.slice(0, e.avain.indexOf(":")), e.avain.slice(e.avain.indexOf(":") + 1)];
    if (laji === "kartta") return h.kartta.has(avain);
    if (laji === "aly") return h.aly.has(avain);
    if (laji === "visa") return h.visat.has(avain);
    return h.pelit.has(e.avain);
  };
  const ryhmat = d.ryhmat.filter((r) => r.ehdokkaat.length);
  const koosta = (ryhma: Ryhma, jarjestys: Ehdokas[]): Avoin => ({ ryhma, napit: jarjestys.slice(0, AIHENAPPEJA) });
  for (const r of ryhmat) {
    if (r.ainaUusi) return koosta(r, r.ehdokkaat);
    const uudet = r.ehdokkaat.filter((e) => !pelattu(e));
    if (uudet.length) return koosta(r, [...uudet, ...vanhimmasta(r.ehdokkaat.filter(pelattu), h)]);
  }
  return ryhmat[0] ? koosta(ryhmat[0], vanhimmasta(ryhmat[0].ehdokkaat, h)) : null;
}

/** Kauimmin sitten pelattu ensin: päivä seitsemältä viime päivältä, muuten pelausjärjestys. */
function vanhimmasta(l: Ehdokas[], h: Pick<JatkoHistoria, "pelit" | "tanaan">): Ehdokas[] {
  const jarjestys = [...h.pelit];
  return [...l].sort((a, b) => (h.tanaan[a.avain] ?? "").localeCompare(h.tanaan[b.avain] ?? "") || jarjestys.indexOf(a.avain) - jarjestys.indexOf(b.avain));
}
