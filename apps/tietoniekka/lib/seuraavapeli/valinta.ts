// SEURAAVA PELI — valinta selaimessa (brief 4.2): ryhmän ensimmäinen pelaamaton, sitten seuraava ryhmä. Jos kaikki on pelattu, avataan
// se, jonka pelaamisesta on pisin aika. Ei koskaan tyhjä, kun ehdokkaita on. Puhdas moduuli.
import type { JatkoHistoria } from "@/lib/suositukset/jatkoValinta";
import { AIHENAPPEJA, type Ehdokas, type Ryhma, type SeuraavaData } from "./tyypit";

export type Avoin = { ryhma: Ryhma; /** Aihenapit, avoin ensimmäisenä. */ napit: Ehdokas[] };

export function valitseSeuraava(d: SeuraavaData, h: Pick<JatkoHistoria, "pelit" | "visat" | "tanaan" | "kartta" | "aly">, yleisvisaPelattu: boolean, kierrosPelattu: (e: Ehdokas) => boolean | null = () => null, ensin: string | null = null): Avoin | null {
  /* Päivän Kumpi? merkitsee Yleisvisan pelatuksi, mutta Yleisvisan oma peli on silti pelaamatta. */
  const pelattu = (e: Ehdokas) => {
    const kierros = kierrosPelattu(e);
    if (kierros !== null) return kierros;
    if (e.avain === "kumpi:yleisvisa" && d.peli === "muu:paivan-kumpi") return yleisvisaPelattu;
    const [laji, avain] = [e.avain.slice(0, e.avain.indexOf(":")), e.avain.slice(e.avain.indexOf(":") + 1)];
    if (laji === "kartta") return h.kartta.has(avain);
    if (laji === "aly") return h.aly.has(avain);
    if (laji === "visa") return h.visat.has(avain);
    return h.pelit.has(e.avain);
  };
  const ryhmat = d.ryhmat.filter((r) => r.ehdokkaat.length);
  const koosta = (ryhma: Ryhma, jarjestys: Ehdokas[]): Avoin => ({ ryhma, napit: karsittu(jarjestys, ensin).slice(0, AIHENAPPEJA) });
  for (const r of ryhmat) {
    if (r.ainaUusi) return koosta(r, r.ehdokkaat);
    const uudet = r.ehdokkaat.filter((e) => !pelattu(e));
    if (uudet.length) return koosta(r, r.vainPelaamattomat ? uudet : [...uudet, ...vanhimmasta(r.ehdokkaat.filter(pelattu), h)]);
  }
  return ryhmat[0] ? koosta(ryhmat[0], vanhimmasta(ryhmat[0].ehdokkaat, h)) : null;
}

/** Juuri pelattu asetus ensin, yksi nappi aihetta kohti. */
function karsittu(l: Ehdokas[], ensin: string | null): Ehdokas[] {
  const jarjestys = ensin ? [...l].sort((a, b) => Number(b.asetus === ensin) - Number(a.asetus === ensin)) : l;
  return jarjestys.filter((e, i) => jarjestys.findIndex((x) => x.nimi === e.nimi) === i);
}

/** Kauimmin sitten pelattu ensin: päivä seitsemältä viime päivältä, muuten pelausjärjestys. */
function vanhimmasta(l: Ehdokas[], h: Pick<JatkoHistoria, "pelit" | "tanaan">): Ehdokas[] {
  const jarjestys = [...h.pelit];
  return [...l].sort((a, b) => (h.tanaan[a.avain] ?? "").localeCompare(h.tanaan[b.avain] ?? "") || jarjestys.indexOf(a.avain) - jarjestys.indexOf(b.avain));
}
