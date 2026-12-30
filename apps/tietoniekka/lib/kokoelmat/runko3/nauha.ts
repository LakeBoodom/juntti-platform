// OTSIKKONAUHA (Heikin toteutusohje 30.12.2026) — kokoelmasivun yläosan laskennat: nimen rivit ja leveys, aihepillerit visan
// alaotsikosta ja pelimuotorivi sivun osioista. Puhtaita funktioita, ei hakuja.
import { katko } from "@/lib/kokoelmat/data";
import { lyhennettyNimi } from "@/lib/korttinimi";
import type { Pelipromo } from "@/lib/promo/tyypit";
import { SN_NIMI } from "@/lib/saaniekka/nimet";
import type { Runko3Data } from "./data";

/* ── Nimen mitoitus (KORTTISÄÄNTÖ) ── Barlow Condensed 800:n isojen kirjainten leveydet em-yksiköinä (fontin omat mitat,
   @fontsource/barlow-condensed). CSS laskee koon tästä: min(katto, tila / em). */
const LEVEYS: Record<string, number> = {
  A: .508, B: .477, C: .47, D: .48, E: .441, F: .427, G: .473, H: .483, I: .235, J: .462, K: .505, L: .437, M: .558, N: .522, O: .479, P: .474,
  Q: .467, R: .481, S: .454, T: .485, U: .48, V: .506, W: .707, X: .49, Y: .492, Z: .419, Å: .508, Ä: .508, Ö: .479, " ": .2, ":": .298, "-": .3,
};
export const versaalitEm = (t: string) => [...t.toUpperCase()].reduce((s, m) => s + (LEVEYS[m] ?? .51), 0);
const pyorista = (n: number) => Math.round(n * 100) / 100;

/** Yhdelle riville mahtuva nimi on enintään tämän levyinen (JALKAPALLO on 4,75 em). */
const YKSI_RIVI = 4.9;
/** Pitkä nimi kahdelle mahdollisimman tasapituiselle riville sanarajalta. */
export function nimenRivit(nimi: string): string[] {
  const sanat = nimi.split(" ");
  if (sanat.length < 2 || versaalitEm(nimi) <= YKSI_RIVI) return [nimi];
  const jaot = sanat.slice(1).map((_, i) => [sanat.slice(0, i + 1).join(" "), sanat.slice(i + 1).join(" ")]);
  const leveys = (rivit: string[]) => Math.max(...rivit.map(versaalitEm));
  return jaot.reduce((a, b) => (leveys(b) < leveys(a) ? b : a));
}
export const leveinRivi = (rivit: string[]) => pyorista(Math.max(...rivit.map(versaalitEm)));

/* ── Kortin otsikko ja aihepillerit ── */
/** Visan nimi kortin otsikoksi ilman alaotsikkoa, ja leveimmän sanan leveys (tavutettavat sanat osina). */
export function kortinOtsikko(nimi: string) {
  const otsikko = katko(lyhennettyNimi(nimi));
  return { otsikko, em: pyorista(Math.max(2, ...otsikko.split(/[\s\u00AD\u200B]+/).map(versaalitEm))) };
}
/** Sama nimi tulosnauhaan, jossa kirjainväli on .06em. */
export function nauhanNimi(nimi: string) {
  const { otsikko } = kortinOtsikko(nimi);
  return { otsikko, em: pyorista(Math.max(2, ...otsikko.split(/[\s\u00AD\u200B]+/).map((s) => versaalitEm(s) + s.length * .06))) };
}
const PILLEREITA = 3;
const PILLERIN_MERKIT = 20;
/** "hitit, yhtyeet ja tekijät" → Hitit, Yhtyeet, Tekijät. Tyhjä, kun alaotsikko ei jakaudu 2–3 lyhyeen aiheeseen. */
export function aihepillerit(nimi: string): string[] {
  const ala = nimi.split(/\s[–—]\s/)[1]?.trim();
  if (!ala || /[?!.]/.test(ala)) return [];
  const osat = ala.split(/\s*,\s*|\s+ja\s+/).filter(Boolean);
  const kelpaa = osat.length > 1 && osat.length <= PILLEREITA && osat.every((o) => o.length <= PILLERIN_MERKIT && o.split(" ").length <= 2 && !o.endsWith("-"));
  return kelpaa ? osat.map((o) => o[0].toUpperCase() + o.slice(1)) : [];
}

/* ── Pelimuotorivi ── */
export type Pelimuotolinkki = { nimi: string; href: string };
/** Pelikortin pelimuoto: sama nimi eri aiheilla on yksi linkki. null = ei peli (tulostettava visapaketti). */
function pelimuoto({ avain, nimi, kuva }: Pelipromo): string | null {
  switch (kuva.laji) {
    case "visapaketti": return null;
    case "kasvot": return TIETOVISAT;
    case "megavisa": return "Megavisa";
    case "kuvavisa": return "Kuvavisat";
    case "ketju": return "Karttapelit";
    case "saa": return SN_NIMI;
    default: return avain === "kuka-kuvassa" ? "Kuka kuvassa?" : nimi;
  }
}
const TIETOVISAT = "Tietovisat";

type Leveys = "puhelin" | "tietokone";
/** Kortin ankkuri. Pelirivi on sivulla kahtena kopiona (puhelin ja tietokone), joten tunnus on kopiokohtainen. */
const tunnus = (rivi: string, i: number, kopio: Leveys) => `pelimuoto-${rivi}-${i + 1}${kopio === "puhelin" ? "-p" : ""}`;
export const pelikortinTunnukset = (rivi: "pelit" | "paiva", maara: number, kopio: Leveys) => Array.from({ length: maara }, (_, i) => tunnus(rivi, i, kopio));

/** Sivun pelimuodot siinä järjestyksessä kuin osiot ovat sivulla (puhelimessa ensimmäinen visaosio on ennen pelejä). */
export function pelimuotorivi({ a, osiot, pelit, paivanPelit, vuosikymmenet }: Runko3Data, leveys: Leveys): Pelimuotolinkki[] {
  const visatEnsin = !!a.karki || !!a.pelit.osionJalkeen;
  const kortit = (rivi: "pelit" | "paiva", lista: Pelipromo[]) => lista.flatMap((p, i) => {
    const nimi = pelimuoto(p);
    /* Kun ensimmäinen osio on aina ennen pelejä, pelirivi on sivulla vain kerran. */
    const kopio = rivi === "pelit" && visatEnsin ? "tietokone" : leveys;
    return nimi ? [{ nimi, href: `#${(kopio === "tietokone" && p.ankkuri) || tunnus(rivi, i, kopio)}` }] : [];
  });
  const visat = osiot.slice(0, 1).map((o) => ({ nimi: TIETOVISAT, href: `#osio-${o.slug}` }));
  const paiva = kortit("paiva", paivanPelit);
  const rivi = kortit("pelit", pelit);
  const linkit = [
    ...(vuosikymmenet.length ? [{ nimi: "Aikamatka", href: "#vuosikymmenet" }] : []),
    ...(leveys === "puhelin" ? [...visat, ...paiva, ...rivi] : visatEnsin ? [...paiva, ...visat, ...rivi] : [...paiva, ...rivi, ...visat]),
  ];
  const muodot = linkit.filter((l, i) => linkit.findIndex((x) => x.nimi === l.nimi) === i);
  return muodot.length > 1 ? muodot : [];
}
