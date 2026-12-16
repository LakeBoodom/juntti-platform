// YHTEINEN VALINTAFUNKTIO (Suositukset 1.2, sääntökirja 1.0 §2–3). Puhdas moduuli: ei DOMia, ei kantaa.
// Palvelin antaa paikoille järjestetyt ehdokkaat; selain lukee historian (lib/pelatutPelit.ts lueHistoria) ja täyttää
// paikat järjestyksessä tällä funktiolla. Historiaa ei lähetetä palvelimelle. Sama funktio palvelee vanhaa
// "Pelaa seuraavaksi" -riviä (urheilu ja henkilöt, p1–p3) ja uutta tulosnäkymää (paikat 7–10).
//
// Säännöt:
//   §2.1 Tunnista peli: visa = quizzes.id (sama kaikilla osoitteilla), peli = pelattuAvain (muoto:pakka),
//        päiväpeli = päivään sidottu avain (Mikä maa? tn-mm-<pvm>, Päivän visa tn_paivan_visa_<pvm>).
//   §2.2 Rajaa: lähtöpeli, selaimessa loppuun pelatut ja saman näkymän aiemmat paikat pois.
//   §2.3 Järjestä: palvelimen järjestys säilyy; ohituskokeilun siirtämät perään (vain kun kokeilu on päällä).
//   §2.4 Tyhjä lisäpaikka piiloon (uusi näkymä); vanha rivi näyttää kaikki-pelattu-tilassa ensimmäisen (ennallaan).
//   §2.5 Vakaus: `pidetyt` = edellisen valinnan kortit; kelvollinen kortti pysyy, vain kelvoton korvataan.
import type { Ehdokas } from "./tyypit";

export type Historia = {
  /** Loppuun pelatut visat (quizzes.id, tn_played_quizzes). */
  visat: Set<string>;
  /** Loppuun pelatut pelit ilman quizzes-riviä (tn_pelatut_pelit). */
  pelit: Set<string>;
  /** Pelattu tänään -merkinnät (tn_pelattu_pvm: quizzes.id → päivä). */
  tanaan: Record<string, string>;
  /** Suomen päivä YYYY-MM-DD. */
  iso: string;
  /** Selaimen avaimen luku (päiväpelien avaimet); null = ei arvoa. */
  avain: (k: string) => string | null;
};

export type ValintaPaikka = { paikka: number; ehdokkaat: Ehdokas[] };
export type Valittu = { paikka: number; e: Ehdokas; /** Valinnan syy testausta ja mittausta varten. */ syy: string };

export type ValintaAsetukset = {
  /** Lähtöpelin tunniste (quizzes.id tai pelin avain): ei koskaan ehdokkaana. */
  lahto?: string | null;
  /** Kun paikan kaikki ehdokkaat on pelattu: "ensimmainen" (vanha rivi) tai "piiloon" (uusi näkymä, oletus). */
  kaikkiPelattu?: "ensimmainen" | "piiloon";
  /** Ohituskokeilu: palauttaa true, jos kohde on siirretty jonon loppuun (lib/seuraavaksi/ohitus.ts). */
  siirretty?: (e: Ehdokas) => boolean;
  /** Edellisen valinnan kortit paikoittain (paluu, pageshow, pelattu-tapahtuma). */
  pidetyt?: Map<number, string>;
};

/** Onko ehdokas pelattu loppuun tässä selaimessa (§2.1). */
export function onPelattu(e: Ehdokas, h: Historia): boolean {
  try {
    switch (e.pelattu?.tapa) {
      case "mika-maa":
        return !!h.avain(`tn-mm-${h.iso}`);
      case "paivan-visa":
        return !!h.avain(`tn_paivan_visa_${h.iso}`) || h.tanaan[e.id] === h.iso || h.visat.has(e.id);
      default:
        if (e.tyyppi === "visa") return h.visat.has(e.id);
        return !!e.pelattuAvain && h.pelit.has(e.pelattuAvain);
    }
  } catch {
    return false;
  }
}

export function valitseSuositukset(paikat: ValintaPaikka[], h: Historia | null, a: ValintaAsetukset = {}): Valittu[] {
  const kaikkiPelattu = a.kaikkiPelattu ?? "piiloon";
  const kelpaa = (e: Ehdokas) => e.id !== a.lahto && !(h && onPelattu(e, h));
  /* §2.5: edellisen valinnan kelvolliset kortit varataan ensin, jotta korvaava kortti ei vie niitä toiselta paikalta. */
  const pidetty = new Map<number, Ehdokas>();
  for (const p of paikat) {
    const id = a.pidetyt?.get(p.paikka);
    const e = id ? p.ehdokkaat.find((x) => x.id === id) : undefined;
    if (e && kelpaa(e) && ![...pidetty.values()].some((x) => x.id === e.id)) pidetty.set(p.paikka, e);
  }
  const varatut = new Set([...pidetty.values()].map((e) => e.id));

  const kaytetty = new Set<string>();
  const ulos: Valittu[] = [];
  for (const p of paikat) {
    const pid = pidetty.get(p.paikka);
    if (pid && !kaytetty.has(pid.id)) {
      kaytetty.add(pid.id);
      ulos.push({ paikka: p.paikka, e: pid, syy: "pidetty" });
      continue;
    }
    const vapaat = p.ehdokkaat.filter((e) => e.id !== a.lahto && !kaytetty.has(e.id) && !varatut.has(e.id));
    const pelaamattomat = h ? vapaat.filter((e) => !onPelattu(e, h)) : vapaat;
    let e: Ehdokas | undefined;
    let syy = h ? "ensimmainen-pelaamaton" : "ilman-historiaa";
    if (pelaamattomat.length) {
      const normaalit = a.siirretty ? pelaamattomat.filter((x) => !a.siirretty!(x)) : pelaamattomat;
      e = normaalit[0];
      /* §3: jos tarjolla on vain siirretty osuva kohde, sen saa näyttää. */
      if (!e) {
        e = pelaamattomat[0];
        syy = "ohitus-ainoa-vaihtoehto";
      } else if (normaalit !== pelaamattomat && pelaamattomat[0] !== e) {
        syy = "ohitus-siirretty-ohi";
      }
    } else if (kaikkiPelattu === "ensimmainen" && vapaat.length) {
      e = vapaat[0];
      syy = "kaikki-pelattu-ensimmainen";
    }
    if (!e) continue;
    kaytetty.add(e.id);
    ulos.push({ paikka: p.paikka, e, syy });
  }
  return ulos;
}

/** Tyhjä historia (estetty tallennus): vain nykyinen peli ja tämän istunnon muisti. */
export const tyhjaHistoria = (iso: string): Historia => ({ visat: new Set(), pelit: new Set(), tanaan: {}, iso, avain: () => null });
