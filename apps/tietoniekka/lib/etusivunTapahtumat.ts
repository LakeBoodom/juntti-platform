// ETUSIVUN KALENTERI (Heikki 2.1.2027): yksi kalenteri ohjaa etusivun laskuria (Juhlabanneri) ja Pelaa aiheittain -osion ajankohtaista
// nostoa. Päivät ovat Suomen aikaa, ja molemmat rajapäivät kuuluvat mukaan. Puhdas moduuli: ei kantaa.
// Juhlien päivät ja koukut tulevat tiedostosta lib/juhlat.ts ja laskevat itse itsensä joka vuodelle. Muut tapahtumat ovat
// vuosikohtaisia rivejä: lisää uusi vuosi uutena rivinä. Ei koske Juhlat-kokoelmaa, hubeja eikä countdowns-taulua.
import { JUHLAT, lisaa, paiviaValissa, type Juhla, type Koukku } from "@/lib/juhlat";

/* ── Juhlat, joilla on laskuri: `ennen` = montako päivää ennen juhlaa laskuri alkaa. Se päättyy juhlan viimeisenä päivänä.
   Muut juhlat ovat vain Juhlat-kokoelmassa. Juhannus puuttuu, koska sillä ei ole visaa eikä kuvaa. ── */
const JUHLALASKURIT: Record<string, number> = { paasiainen: 14, vappu: 7, halloween: 14, itsenaisyyspaiva: 14, joulu: 14, uusivuosi: 4 };

type Jakso = { alku: string; loppu: string };
export type Tapahtuma = {
  avain: string;
  laskuri?: Jakso & {
    /** Päivä, johon lasketaan. */
    kohde: string;
    /** Bannerin tunniste ja sen vieressä kohdepäivän nimi. */
    tunniste: string; nimi: string;
    /** "päivää <ill>" ja kohdepäivän teksti. */
    ill: string; tanaan: string;
    koukku: Koukku;
  };
  /** Aihe (kokoelman slug), joka nousee ryhmänsä isoksi nostoksi. Ilman päiviä rivi ei näy. */
  nosto?: Partial<Jakso> & { aihe: string; merkki: string };
};

export const TAPAHTUMAT: Tapahtuma[] = [
  {
    avain: "umk-2027",
    laskuri: {
      alku: "2027-02-06", loppu: "2027-02-20", kohde: "2027-02-20", tunniste: "UMK", nimi: "Finaali", ill: "UMK-finaaliin", tanaan: "UMK-finaali tänään",
      koukku: {
        visa: "umk-uuden-musiikin-kilpailu", kysymys: "Mistä Windows95man kuoriutui UMK-esityksensä alussa?", korostus: "Windows95man",
        ala: "", cta: "Selvitä vastaus", kuva: "/20/etusivu/laskuri-umk.webp", kuvaPos: "40% 20%", luonnos: true,
      },
    },
    nosto: { aihe: "euroviisut", alku: "2027-02-06", loppu: "2027-02-20", merkki: "UMK 20.2." },
  },
  /* Päivät lisätään, kun Liiga on vahvistanut ne. Siihen asti rivi ei näy. */
  { avain: "sm-liiga-2027", nosto: { aihe: "jaakiekko", merkki: "Pudotuspelit" } },
  {
    avain: "eduskuntavaalit-2027",
    laskuri: {
      alku: "2027-04-04", loppu: "2027-04-18", kohde: "2027-04-18", tunniste: "Vaalit", nimi: "Eduskuntavaalit", ill: "eduskuntavaaleihin", tanaan: "Vaalipäivä tänään",
      koukku: {
        visa: "vaalikopissa-tunnetko-suomalaisen-vaalitavan", kysymys: "Miksi kukaan ei saa ehdokasnumeroa yksi?", korostus: "yksi?",
        ala: "", cta: "Selvitä vastaus", kuva: "/20/vaalit/visat/vaalikopissa-tunnetko-suomalaisen-vaalitavan.webp", kuvaPos: "40% 0%", luonnos: true,
      },
    },
    nosto: { aihe: "vaalit", alku: "2027-04-04", loppu: "2027-04-18", merkki: "Vaalit 18.4." },
  },
  {
    avain: "euroviisut-2027",
    laskuri: {
      alku: "2027-05-02", loppu: "2027-05-15", kohde: "2027-05-15", tunniste: "Euroviisut", nimi: "Finaali", ill: "Euroviisujen finaaliin", tanaan: "Finaali tänään",
      koukku: {
        visa: "suomi-euroviisuissa", kysymys: "Minkä soittimen muotoinen oli Helsingin euroviisulava 2007?", korostus: "soittimen",
        ala: "", cta: "Selvitä vastaus", kuva: "/20/euroviisut/hero.webp", luonnos: true,
      },
    },
    nosto: { aihe: "euroviisut", alku: "2027-05-02", loppu: "2027-05-15", merkki: "Finaali 15.5." },
  },
  {
    avain: "jaakiekon-mm-2027",
    laskuri: {
      alku: "2027-05-16", loppu: "2027-05-30", kohde: "2027-05-30", tunniste: "Leijonat", nimi: "MM-finaali", ill: "MM-finaaliin", tanaan: "MM-finaali tänään",
      koukku: {
        visa: "leijonat-mm-2026-kulta", kysymys: "Kuka ratkaisi vuoden 2026 MM-finaalin jatkoajalla?", korostus: "ratkaisi",
        ala: "", cta: "Selvitä vastaus", kuva: "/20/jaakiekko/jk-leijonat-mm2026-kuva.webp", luonnos: true,
      },
    },
    nosto: { aihe: "jaakiekko", alku: "2027-05-14", loppu: "2027-05-30", merkki: "MM-kisat" },
  },
];

const onVoimassa = (iso: string, j: Partial<Jakso>): boolean => !!j.alku && !!j.loppu && j.alku <= iso && iso <= j.loppu;

/** Yhteinen muoto juhlille ja muille tapahtumille. `kohde` ja `alku` ovat UTC-keskiyön millisekunteina kuten lib/juhlat.ts:ssä. */
export type Laskuri = {
  tunniste: string; nimi: string; paivia: number; kohde: number; alku: number; ill: string; tanaan: string;
  koukku?: Koukku; visat: string[]; kuva?: string;
  /** Juhlan slug; tapahtumilla null. */
  juhla: string | null;
  /** Juhlan oma väri; tapahtumilla null, jolloin väri on aiheen. */
  vari: string | null; aihe: string | null;
};

function juhlanLaskuri(j: Juhla, ennen: number, tanaan: number): Laskuri | null {
  const vuosi = new Date(tanaan).getUTCFullYear();
  for (const y of [vuosi - 1, vuosi]) {
    const alku = j.paiva(y);
    if (tanaan < lisaa(alku, -ennen) || tanaan > lisaa(alku, j.loppu ?? 0)) continue;
    const kohde = lisaa(alku, j.kohde ?? 0);
    return {
      tunniste: "Juhlat", nimi: j.nimi, paivia: Math.max(0, paiviaValissa(kohde, tanaan)), kohde, alku, ill: j.ill, tanaan: j.tervehdys ?? `${j.nimi} tänään`,
      koukku: j.koukku, visat: j.visat, kuva: j.kuva, juhla: j.slug, vari: j.accent, aihe: null,
    };
  }
  return null;
}

/** Päivän laskuri tai null. Visan julkaisu ja luonnoskoukku tarkistetaan kutsujassa (lib/etusivu5.ts). */
export function paivanLaskuri(iso: string): Laskuri | null {
  const tanaan = Date.parse(`${iso}T00:00:00Z`);
  for (const t of TAPAHTUMAT) {
    const l = t.laskuri;
    if (!l || !onVoimassa(iso, l)) continue;
    const kohde = Date.parse(`${l.kohde}T00:00:00Z`);
    return {
      tunniste: l.tunniste, nimi: l.nimi, paivia: Math.max(0, paiviaValissa(kohde, tanaan)), kohde, alku: kohde, ill: l.ill, tanaan: l.tanaan,
      koukku: l.koukku, visat: [l.koukku.visa], kuva: l.koukku.kuva, juhla: null, vari: null, aihe: t.nosto?.aihe ?? null,
    };
  }
  for (const j of JUHLAT) {
    const ennen = JUHLALASKURIT[j.slug];
    const l = ennen === undefined ? null : juhlanLaskuri(j, ennen, tanaan);
    if (l) return l;
  }
  return null;
}

const NOSTOJA = 2;
/** Päivän ajankohtaiset aiheet: aihe → merkki. Enintään kaksi kerralla ja yksi ryhmässä; aiemmin päättyvä voittaa. */
export function ajankohtaisetAiheet(iso: string, ryhma: (aihe: string) => string | undefined): Map<string, string> {
  const nostot = TAPAHTUMAT.flatMap((t) => (t.nosto && onVoimassa(iso, t.nosto) && ryhma(t.nosto.aihe) ? [t.nosto] : []))
    .sort((a, b) => a.loppu!.localeCompare(b.loppu!));
  const valitut = nostot.filter((n, i) => nostot.findIndex((x) => ryhma(x.aihe) === ryhma(n.aihe)) === i).slice(0, NOSTOJA);
  return new Map(valitut.map((n) => [n.aihe, n.merkki]));
}
