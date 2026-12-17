// HAASTELINKIT (Karttapelit 2.4 §9, Heikki 17.12.2026): vastaanottaja pelaa saman haasteen kuin lähettäjä, vaikka arvonta
// muuttuisi myöhemmin. Arvottu kierros kulkee osoitteessa tunnisteena, joka sisältää itse kierroksen (reitin alueet tai
// maan), ei arvonnan siementä. Siksi linkki ei riipu arvontalogiikasta eikä tarvitse tietokantaa.
//
//   Reittipelit  ?reitti=h1…  lähtö, maali ja välialueet aakkosjärjestyksessä (järjestys ratkaistaan palvelimella: reitillä on
//                             aina tasan yksi oikea järjestys, joten se ei ole tunnisteessa)
//   Mikä maa?    ?kohde=m1…   maan ISO-tunnus
//
// Tunniste ei paljasta vastausta suoraan: merkit pakataan luvuksi, joka sekoitetaan kiinteällä maskilla ja kirjoitetaan
// 36-kantaisena (pienet kirjaimet ja numerot, mahtuu vanhoihin siemensääntöihin ja tilastosarakkeisiin ≤ 40 merkkiä).
// Se on peite, ei salaus: utelias voi purkaa sen, mutta linkistä ei näe ratkaisua.
//
// Vanhat linkit (?reitti=x7k2, viikko-…, kaupunki-…, ?kohde=x7k2) toimivat kuten ennen. Viikon reitit ja kaupunkireitit ovat
// jo pysyviä (käsin kirjoitettu lista), Junankuljettajan siemen kertoo vuoron suoraan (lib/junankuljettaja/vuoro.ts).
// Jatkokehitys: yhteinen lyhytlinkki (tietoniekka.fi/j/Ab3kP7), ks. DESIGN_SYSTEM.md → Karttapelit 2.4.
// Tavallinen moduuli: kelpaa selaimeen ja palvelimelle.

const MERKIT = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.-";
const KANTA = BigInt(MERKIT.length);
/* 256-bittinen maski (kultaisen leikkauksen ja √2:n desimaaleista); riittää 42 merkkiin. Ei saa muuttaa: vanhat linkit
   purkautuvat vain samalla maskilla. */
const MASKI = BigInt("0x9e3779b97f4a7c15f39cc0605cedc834108227" + "6bf3a27251f86c6a11d0c18e956a09e667f3bcc908b2fb1366ea957d3e3adec");

const bitit = (n: bigint) => n.toString(2).length;

/** "h1" + 36-kantainen peitelty luku merkkijonosta (vain MERKIT-aakkoston merkkejä). */
function peita(etuliite: string, teksti: string): string | null {
  let n = BigInt(1);
  for (const c of teksti) {
    const i = MERKIT.indexOf(c);
    if (i < 0) return null;
    n = n * KANTA + BigInt(i);
  }
  const b = bitit(n);
  /* Ylin bitti (johtava 1) jää ennalleen, jotta pituus säilyy ja purku tietää maskin leveyden. */
  const maski = MASKI & ((BigInt(1) << BigInt(b - 1)) - BigInt(1));
  return etuliite + (n ^ maski).toString(36);
}

function pura(etuliite: string, tunniste: string): string | null {
  if (!tunniste.startsWith(etuliite)) return null;
  const runko = tunniste.slice(etuliite.length);
  if (!/^[0-9a-z]{1,60}$/.test(runko)) return null;
  let t = BigInt(0);
  for (const c of runko) t = t * BigInt(36) + BigInt(parseInt(c, 36));
  const b = bitit(t);
  if (b < 2 || b > 257) return null;
  let n = t ^ (MASKI & ((BigInt(1) << BigInt(b - 1)) - BigInt(1)));
  const merkit: string[] = [];
  while (n > BigInt(1)) {
    merkit.push(MERKIT[Number(n % KANTA)]);
    n /= KANTA;
  }
  return n === BigInt(1) ? merkit.reverse().join("") : null;
}

const REITTI = "h1";
const MAA = "m1";
/** Reittihaasteen tunniste: h1 + 20–38 merkkiä (vanhat siemenet ovat ≤ 10 merkkiä tai alkavat viikko-/kaupunki-). */
export const onReittihaaste = (s: string | null | undefined): s is string => !!s && /^h1[0-9a-z]{18,38}$/.test(s);
export const onMaahaaste = (s: string | null | undefined): s is string => !!s && /^m1[0-9a-z]{2,14}$/.test(s);

/** Reitin tunniste alueista oikeassa järjestyksessä. Välialueet aakkosjärjestykseen (järjestys ei kulje linkissä). */
export function reittiHaaste(ids: string[]): string | null {
  if (ids.length < 3) return null;
  const valit = ids.slice(1, -1).slice().sort();
  const t = peita(REITTI, [ids[0], ids[ids.length - 1], ...valit].join("."));
  return t && onReittihaaste(t) ? t : null;
}

/** Tunnisteesta lähtö, maali ja välialueet (aakkosjärjestyksessä), tai null. */
export function reittiHaasteesta(tunniste: string): { alku: string; loppu: string; valit: string[] } | null {
  if (!onReittihaaste(tunniste)) return null;
  const osat = pura(REITTI, tunniste)?.split(".") ?? [];
  if (osat.length < 3 || osat.some((o) => !o)) return null;
  return { alku: osat[0], loppu: osat[1], valit: osat.slice(2) };
}

export function maaHaaste(iso: string): string | null {
  const t = /^[A-Z]{3}$/.test(iso) ? peita(MAA, iso) : null;
  return t && onMaahaaste(t) ? t : null;
}

export function maaHaasteesta(tunniste: string): string | null {
  if (!onMaahaaste(tunniste)) return null;
  const iso = pura(MAA, tunniste);
  return iso && /^[A-Z]{3}$/.test(iso) ? iso : null;
}
