// KAHVITAUKO 1.1 — lähteiden vahvistus (02-Toimitus.md, Uutisajo 1–2).
// Automaattisesti valittava uutinen vaatii kaksi riippumatonta vahvistusta (eri alkuperä), joista yksi ensisijainen.
// Sama tiedote kahdessa lehdessä (sama alkuperä) on yksi lähde. Ristiriita, muuttuva tulos, puuttuva aika tai epäselvä
// nimi jättää alkuperäisen kysymyksen paikalleen: ehdotus hylätään ja syy kirjataan.
import { RYTMI } from "../aika";
import type { AineistonLahde, Ehdokas } from "./tyypit";

const norm = (s: string | null | undefined) => (s ?? "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** Riippumattomien alkuperien määrä (sama alkuperä eri osoitteissa = 1). */
export function riippumattomat(lahteet: AineistonLahde[]): number {
  return new Set(lahteet.map((l) => norm(l.alkupera) || norm(l.url))).size;
}

/** Aineiston sulkuhetki (Helsinki) UTC-aikana: tapahtuman pitää olla toteutunut ennen tätä. */
export function sulkuhetki(pvm: string): Date {
  // Helsingin aika on UTC+2 talvella ja UTC+3 kesällä: haetaan oikea siirtymä Intl:n kautta.
  const [h, m] = RYTMI.sulku.split(":").map(Number);
  const arvaus = new Date(`${pvm}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00Z`);
  const osat = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Helsinki", hour: "2-digit", hourCycle: "h23" }).format(arvaus);
  const siirtyma = (Number(osat) - h + 24) % 24;
  return new Date(arvaus.getTime() - siirtyma * 3600_000);
}

/** ennakkoTanaan = väite koskee tämän päivän ennalta ilmoitettua tapahtumaa ("presidentti vierailee tänään …"). Juonnon
 *  pitää silloin puhua suunnitelmasta (preesens/futuuri), ei toteutuneesta; mallitarkistus saa tämän tiedon. */
export type Vahvistus = { riippumattomia: number; syy: string | null; ennakkoTanaan?: boolean };

/** Helsingin kalenteripäivä ISO-ajasta. */
const helsinginPaiva = (iso: string) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Helsinki" }).format(new Date(iso));

/** Vahvistuksen tulos: syy = null, jos ehdokas kelpaa generointiin. */
export function vahvista(e: Ehdokas, pvm: string): Vahvistus {
  const l = e.lahteet;
  const n = riippumattomat(l);
  const hylkaa = (syy: string): Vahvistus => ({ riippumattomia: n, syy });
  if (!l.length) return hylkaa("Ei lähteitä");
  // Ristiriita: lähteet kertovat eri arvon (esim. eri voittaja tai tulos).
  const arvot = new Set(l.map((x) => norm(x.arvo)).filter(Boolean));
  if (arvot.size > 1) return hylkaa(`Lähteet ovat ristiriidassa (${[...new Set(l.map((x) => x.arvo).filter(Boolean))].join(" / ")})`);
  // Muuttuva tulos (esim. kesken oleva kilpailu, vahvistamaton tulos).
  if (l.some((x) => x.tila === "muuttuva")) return hylkaa("Tulos voi vielä muuttua");
  // Epäselvä nimi: lähteet puhuvat eri kohteesta.
  const kohteet = new Set(l.map((x) => norm(x.kohde)).filter(Boolean));
  if (kohteet.size > 1) return hylkaa(`Nimi on epäselvä (${[...new Set(l.map((x) => x.kohde).filter(Boolean))].join(" / ")})`);
  // Aika: tapahtuma-aika pitää olla vähintään yhdessä lähteessä, eivätkä lähteet saa olla siitä eri mieltä.
  const ajat = l.map((x) => x.tapahtuma_at).filter((x): x is string => !!x);
  if (!ajat.length) return hylkaa("Tapahtuma-aika puuttuu");
  const paivat = new Set(ajat.map((x) => new Date(x).toISOString().slice(0, 10)));
  if (paivat.size > 1) return hylkaa("Lähteet ovat ristiriidassa tapahtuman ajasta");
  // Ennakko ei todista toteutumista (esim. tiedote ohjelmasta ei yksin todista esiintymistä). Poikkeus: tämän päivän
  // ennalta ilmoitettu tapahtuma kahdesta riippumattomasta virallisesta ennakkotiedotteesta (Heikki 19.12.2026:
  // "jos presidentti vierailee tänään Riihimäellä"). Silloin väite on suunnitelma, ei toteutunut tapahtuma.
  const vainEnnakko = !l.some((x) => x.tila !== "ennakko");
  const ennakkoTanaan = vainEnnakko && ajat.every((x) => helsinginPaiva(x) === pvm);
  if (vainEnnakko && !ennakkoTanaan) return hylkaa("Vain ennakkotieto: tapahtuman toteutumista ei ole vahvistettu");
  const sulku = sulkuhetki(pvm).getTime();
  if (!ennakkoTanaan && ajat.some((x) => new Date(x).getTime() > sulku)) return hylkaa("Tapahtuma ei ole toteutunut ennen aineiston sulkua");
  if (n < 2) return hylkaa(l.length > 1 ? "Vain yksi riippumaton lähde (sama tiedote useassa osoitteessa)" : "Vain yksi lähde");
  const ensisijaiset = l.filter((x) => x.ensisijainen && (ennakkoTanaan || x.tila !== "ennakko"));
  if (!ensisijaiset.length) return hylkaa("Ensisijainen lähde puuttuu (virallinen kalenteri, järjestäjä tai tulospalvelu)");
  // Vahvistava kohta pitää olla tallennettuna, mutta lyhyenä (ei artikkelin kopio).
  if (l.some((x) => !x.kohta?.trim())) return hylkaa("Lähteeltä puuttuu vahvistava kohta");
  if (l.some((x) => x.kohta.length > 300)) return hylkaa("Vahvistava kohta on liian pitkä (enintään 300 merkkiä, ei artikkelin kopiota)");
  return { riippumattomia: n, syy: null, ...(ennakkoTanaan ? { ennakkoTanaan: true } : {}) };
}
