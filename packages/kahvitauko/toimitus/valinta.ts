// KAHVITAUKO 1.1 — yhdistelmävalinta (02-Toimitus.md, Uutisajo 3).
// Käydään läpi alkuperäinen, vaihto 1, vaihto 2 ja molemmat. Jokainen yhdistelmä, jonka painoksenVirheet (sis. vuodot
// kaikissa kannen sallimissa aloitusjärjestyksissä) tai kohdistuksenVirheet on ei-tyhjä, hylätään. Paras kelvollinen
// valitaan; jos mikään vaihto ei paranna päivää, valitaan alkuperäinen eli nolla vaihtoa.
import { kohdistuksenVirheet } from "../kohdistus";
import { painoksenVirheet } from "../tarkistukset";
import type { Kansi, KysymysSisalto, Yhdistelma } from "../tyypit";
import { YHDISTELMAT } from "../tyypit";
import { PARANNUSKYNNYS } from "./tarkistus";

export type Painos = { kansi: Kansi | null; kysymykset: KysymysSisalto[]; loppi: string[] };
export type Vaihto = { id: string; sisalto: KysymysSisalto; kansi_muutos: Partial<Kansi> | null; pisteet: number };

export type YhdistelmanArvio = { yhdistelma: Yhdistelma; kelvollinen: boolean; arvo: number; virheet: string[] };
export type Valinta = { valittu: Yhdistelma; vaihdot: Vaihto[]; arviot: YhdistelmanArvio[] };

/** Rakentaa yhdistelmän painoksen. Kannen muutos yhdistetään kuten kannassa (kt_vie_ehdotus: kansi || kansi_muutos). */
export function rakennaPainos(p: Painos, vaihdot: Vaihto[]): { painos: Painos; ristiriidat: string[] } {
  const ristiriidat: string[] = [];
  const avaimet = new Set<string>();
  let kansi = p.kansi;
  for (const v of vaihdot) {
    if (!v.kansi_muutos) continue;
    for (const a of Object.keys(v.kansi_muutos)) {
      if (avaimet.has(a)) ristiriidat.push(`Molemmat vaihdot muuttavat kannen kohtaa "${a}"`);
      avaimet.add(a);
    }
    kansi = { ...(kansi ?? ({} as Kansi)), ...v.kansi_muutos } as Kansi;
  }
  const kysymykset = p.kysymykset.map((k) => vaihdot.find((v) => v.sisalto.nro === k.nro)?.sisalto ?? k);
  return { painos: { kansi, kysymykset, loppi: p.loppi }, ristiriidat };
}

export function painoksenKaikkiVirheet(p: Painos): string[] {
  return [
    ...painoksenVirheet(p.kansi, p.kysymykset, p.loppi).filter((h) => h.taso === "virhe").map((h) => h.teksti),
    ...(p.kansi ? kohdistuksenVirheet(p.kansi) : []),
  ];
}

export function valitseYhdistelma(alkuperainen: Painos, ehdokkaat: { 1?: Vaihto; 2?: Vaihto }): Valinta {
  const vaihdotFor = (y: Yhdistelma): Vaihto[] | null => {
    const v1 = ehdokkaat[1], v2 = ehdokkaat[2];
    if (y === "alkuperainen") return [];
    if (y === "vaihto1") return v1 ? [v1] : null;
    if (y === "vaihto2") return v2 ? [v2] : null;
    return v1 && v2 ? [v1, v2] : null;
  };
  const arviot: YhdistelmanArvio[] = [];
  for (const y of YHDISTELMAT) {
    const vaihdot = vaihdotFor(y);
    if (!vaihdot) { arviot.push({ yhdistelma: y, kelvollinen: false, arvo: 0, virheet: ["Ei ehdotusta tälle paikalle"] }); continue; }
    const { painos, ristiriidat } = rakennaPainos(alkuperainen, vaihdot);
    const virheet = [...ristiriidat, ...painoksenKaikkiVirheet(painos)];
    // Arvo = kuinka paljon vaihdot parantavat päivää. Alle kynnyksen jäävä vaihto ei paranna (arvo ≤ 0).
    const arvo = vaihdot.reduce((s, v) => s + (v.pisteet - PARANNUSKYNNYS), 0);
    arviot.push({ yhdistelma: y, kelvollinen: virheet.length === 0, arvo, virheet });
  }
  // Paras kelvollinen vaihto, jonka arvo > 0; tasapelissä vähemmän vaihtoja. Muuten nolla vaihtoa.
  const parannukset = arviot.filter((a) => a.yhdistelma !== "alkuperainen" && a.kelvollinen && a.arvo > 0)
    .sort((a, b) => b.arvo - a.arvo || (a.yhdistelma === "molemmat" ? 1 : 0) - (b.yhdistelma === "molemmat" ? 1 : 0));
  const valittu = parannukset[0]?.yhdistelma ?? "alkuperainen";
  return { valittu, vaihdot: vaihdotFor(valittu) ?? [], arviot };
}
